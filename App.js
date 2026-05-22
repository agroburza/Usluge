const PLUS_BASE = 'https://plus.ab.hr';

const trimSlash = (value) => String(value || '').replace(/\/$/, '');

const buildUrl = (path, query = {}) => {
  const root = trimSlash(PLUS_BASE);
  const cleanPath = String(path || '').startsWith('/') ? path : `/${path}`;
  const params = new URLSearchParams();

  Object.entries(query || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.append(key, value);
    }
  });

  const suffix = params.toString();
  return `${root}${cleanPath}${suffix ? `?${suffix}` : ''}`;
};

const getText = async (path, query = {}) => {
  const response = await fetch(buildUrl(path, query), {
    method: 'GET',
    credentials: 'include',
    headers: {
      Accept: 'text/html,application/json',
      'X-Requested-With': 'XMLHttpRequest',
    },
  });

  const text = await response.text();

  if (!response.ok) {
    throw new Error(`AB+ HTTP ${response.status}`);
  }

  return text;
};

const parseJsonText = (text) => {
  try {
    return JSON.parse(text || '{}');
  } catch (error) {
    throw new Error('AB+ nije vratio ispravan JSON odgovor.');
  }
};

const extractCsrfToken = (html) => {
  const inputMatch = String(html || '').match(/name=["']_token["'][^>]*value=["']([^"']+)["']/i);
  if (inputMatch?.[1]) return inputMatch[1];

  const metaMatch = String(html || '').match(/name=["']csrf-token["'][^>]*content=["']([^"']+)["']/i);
  return metaMatch?.[1] || '';
};

const appendNested = (params, key, value) => {
  if (Array.isArray(value)) {
    value.forEach((item) => params.append(key, item));
    return;
  }

  params.append(key, value ?? '');
};

export async function fetchAbPlusList(module) {
  const text = await getText(module.path);
  const json = parseJsonText(text);
  const collectionKey = module.collectionKey || module.key;
  const value = json?.[collectionKey] || json?.data || json;

  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  if (value && typeof value === 'object') return Object.values(value);

  return [];
}

export async function fetchAbPlusItem(module, id) {
  const text = await getText(`${module.path}/edit`, { [module.editParam || 'id']: id });
  return parseJsonText(text);
}

export async function fetchAbPlusOptions(modules) {
  const entries = await Promise.all(
    modules.map(async (module) => {
      try {
        const list = await fetchAbPlusList(module);
        return [module.key, list];
      } catch (error) {
        return [module.key, []];
      }
    })
  );

  return Object.fromEntries(entries);
}

export async function saveAbPlusItem(module, values, id = null) {
  const isEdit = !!id;
  const formPath = isEdit ? `${module.path}/edit` : `${module.path}/new`;
  const submitPath = isEdit ? `${module.path}/update` : `${module.path}/store`;
  const html = await getText(formPath, isEdit ? { [module.editParam || 'id']: id } : {});
  const token = extractCsrfToken(html);

  if (!token) {
    throw new Error('AB+ CSRF token nije pronaden. Otvorite AB+ jednom nakon prijave pa pokusajte ponovno.');
  }

  const body = new URLSearchParams();
  body.append('_token', token);
  body.append('_method', isEdit ? 'PATCH' : 'PUT');

  if (isEdit) {
    body.append('id', id);
    if ((module.editParam || 'id') !== 'id') {
      body.append(module.editParam, id);
    }
  }

  module.fields.forEach((field) => {
    if (field.type === 'checkbox') {
      body.append(field.name, values[field.name] ? '1' : '0');
      return;
    }

    appendNested(body, field.name, values[field.name]);
  });

  const response = await fetch(buildUrl(submitPath, isEdit ? { [module.editParam || 'id']: id } : {}), {
    method: 'POST',
    credentials: 'include',
    headers: {
      Accept: 'application/json,text/html',
      'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: body.toString(),
  });

  const text = await response.text();

  if (!response.ok) {
    throw new Error(text?.slice(0, 180) || `AB+ HTTP ${response.status}`);
  }

  return text;
}
