import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  ToastAndroid,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Location from 'expo-location';
import {
  fetchAbPlusItem,
  fetchAbPlusList,
  fetchAbPlusOptions,
  saveAbPlusItem,
} from '../services/abPlusApi';

const currentYear = String(new Date().getFullYear());

const typeOptions = [
  { value: '0', label: 'Oranica' },
  { value: '1', label: 'Livada' },
  { value: '2', label: 'Vinograd' },
  { value: '3', label: 'Vocnjak' },
  { value: '4', label: 'Maslinik' },
  { value: '5', label: 'Pasnjak' },
];

const manureTypeOptions = [
  { value: '0', label: 'Mineralno' },
  { value: '1', label: 'Stajsko' },
];

const livestockCategoryOptions = [
  'Goveda',
  'Ovce',
  'Koze',
  'Svinje',
  'Perad',
  'Pcele',
  'Ostalo',
].map((item) => ({ value: item, label: item }));

const moduleDefs = [
  {
    key: 'fields',
    path: '/field',
    collectionKey: 'fields',
    editParam: 'field_id',
    title: 'Zemljista',
    singular: 'Zemljiste',
    icon: '[ ]',
    description: 'Parcele, ARKOD, velicina i najam.',
    display: ['name', 'arkod', 'size'],
    fields: [
      { name: 'name', label: 'Domace ime', required: true },
      { name: 'arkod', label: 'ARKOD' },
      { name: 'size', label: 'Velicina zemljista (ha)', keyboardType: 'decimal-pad' },
      { name: 'type', label: 'Tip zemljista', type: 'select', options: typeOptions, defaultValue: '0' },
      { name: 'eco', label: 'Ekoloska proizvodnja', type: 'checkbox' },
      { name: 'ownership[owner_name]', valueKey: 'owner_name', label: 'Vlasnik/najmodavac' },
      { name: 'ownership[rent_start_date]', valueKey: 'rent_start_date', label: 'Najam OD' },
      { name: 'ownership[rent_end_date]', valueKey: 'rent_end_date', label: 'Najam DO' },
      { name: 'ezp_kanali', label: 'EZP - kanali', keyboardType: 'decimal-pad' },
      { name: 'ezp_sume', label: 'EZP - sume, jarci', keyboardType: 'decimal-pad' },
      { name: 'latitude', label: 'Zemljopisna sirina', keyboardType: 'decimal-pad' },
      { name: 'longitude', label: 'Zemljopisna duzina', keyboardType: 'decimal-pad' },
      { name: 'arkod_link', label: 'ARKOD poveznica' },
    ],
  },
  {
    key: 'reports',
    path: '/report',
    collectionKey: 'reports',
    editParam: 'report_id',
    title: 'Unosi kultura',
    singular: 'Unos kulture',
    icon: 'O',
    description: 'Sezonski unos po parcelama.',
    display: ['production_year', 'field.name', 'field_id'],
    fields: [
      { name: 'production_year', label: 'Sezonska godina', defaultValue: currentYear, keyboardType: 'number-pad' },
      { name: 'field_id', label: 'Zemljiste', type: 'select', optionSource: 'fields', optionLabel: 'name' },
    ],
  },
  {
    key: 'livestock_user_stock',
    path: '/livestock-user-stock',
    collectionKey: 'livestockUserStocks',
    editParam: 'livestock_user_stock_id',
    title: 'Stanje stoke',
    singular: 'Stanje stoke',
    icon: '<>',
    description: 'Pocetno stanje i godina za stoku.',
    display: ['stock_year', 'livestock.name', 'stock'],
    fields: [
      { name: 'stock_year', label: 'Proizvodna godina', defaultValue: currentYear, keyboardType: 'number-pad' },
      { name: 'category', label: 'Pasmina', type: 'select', options: livestockCategoryOptions },
      { name: 'livestock_id', label: 'Stoka', type: 'select', optionSource: 'livestock', optionLabel: 'name' },
      { name: 'stock', label: 'Pocetno stanje', keyboardType: 'number-pad' },
    ],
  },
  {
    key: 'product_reports',
    path: '/product-report',
    collectionKey: 'productReports',
    editParam: 'product_report_id',
    title: 'Proizvodi - zapisi',
    singular: 'Zapis proizvoda',
    icon: '[]',
    description: 'Prodaja, kolicina, cijena i trosak.',
    display: ['report_date', 'product.name', 'amount'],
    fields: [
      { name: 'report_date', label: 'Datum', defaultValue: new Date().toISOString().slice(0, 10) },
      { name: 'product_id', label: 'Proizvod', type: 'select', optionSource: 'products', optionLabel: 'name' },
      { name: 'category', label: 'Tip proizvoda' },
      { name: 'amount', label: 'Kolicina', keyboardType: 'decimal-pad' },
      { name: 'price', label: 'Cijena', keyboardType: 'decimal-pad' },
      { name: 'expense', label: 'Troskovi', keyboardType: 'decimal-pad' },
    ],
  },
  {
    key: 'cultures',
    path: '/culture',
    collectionKey: 'cultures',
    editParam: 'culture_id',
    title: 'Kulture',
    singular: 'Kultura',
    icon: '*',
    description: 'Kulture, kategorije i zadane vrijednosti.',
    display: ['name', 'category', 'price'],
    fields: [
      { name: 'name', label: 'Kultura', required: true },
      { name: 'category', label: 'Kategorija' },
      { name: 'arable', label: 'Osnovna kultura', type: 'checkbox' },
      { name: 'calculate_diversity', label: 'Raznolikost', type: 'checkbox', defaultValue: true },
      { name: 'yield_n', label: 'N', defaultValue: '70', keyboardType: 'decimal-pad' },
      { name: 'yield_p', label: 'P', defaultValue: '70', keyboardType: 'decimal-pad' },
      { name: 'yield_k', label: 'K', defaultValue: '70', keyboardType: 'decimal-pad' },
      { name: 'price', label: 'Cijena EUR', defaultValue: '0', keyboardType: 'decimal-pad' },
      { name: 'yield', label: 'Prinos', defaultValue: '0', keyboardType: 'decimal-pad' },
      { name: 'expense', label: 'Trosak', defaultValue: '0', keyboardType: 'decimal-pad' },
      { name: 'pesticides[]', label: 'Pesticidi', type: 'multiselect', optionSource: 'pesticides', optionLabel: 'name' },
    ],
  },
  {
    key: 'livestock',
    path: '/livestock',
    collectionKey: 'livestocks',
    editParam: 'livestock_id',
    title: 'Stoka',
    singular: 'Stoka',
    icon: '^',
    description: 'Vrste stoke i ekonomske vrijednosti.',
    display: ['name', 'category', 'price'],
    fields: [
      { name: 'name', label: 'Stoka', required: true },
      { name: 'category', label: 'Pasmina', type: 'select', options: livestockCategoryOptions },
      { name: 'price', label: 'Cijena', keyboardType: 'decimal-pad' },
      { name: 'weight', label: 'Tezina', keyboardType: 'decimal-pad' },
      { name: 'expense', label: 'Potrosnja', keyboardType: 'decimal-pad' },
      { name: 'income', label: 'Prihod', keyboardType: 'decimal-pad' },
    ],
  },
  {
    key: 'products',
    path: '/product',
    collectionKey: 'products',
    editParam: 'product_id',
    title: 'Proizvodi',
    singular: 'Proizvod',
    icon: '[]',
    description: 'Proizvodi i pocetne vrijednosti.',
    display: ['name', 'category', 'price'],
    fields: [
      { name: 'name', label: 'Proizvod', required: true },
      { name: 'category', label: 'Kategorija' },
      { name: 'price', label: 'Cijena', keyboardType: 'decimal-pad' },
      { name: 'amount', label: 'Kolicina', keyboardType: 'decimal-pad' },
      { name: 'expense', label: 'Troskovi', keyboardType: 'decimal-pad' },
    ],
  },
  {
    key: 'pesticides',
    path: '/pesticide',
    collectionKey: 'pesticides',
    editParam: 'pesticide_id',
    title: 'Pesticidi',
    singular: 'Pesticid',
    icon: '#',
    description: 'Sredstva i povezane kulture.',
    display: ['name'],
    fields: [
      { name: 'name', label: 'Pesticid', required: true },
      { name: 'cultures[]', label: 'Kulture', type: 'multiselect', optionSource: 'cultures', optionLabel: 'name' },
    ],
  },
  {
    key: 'manures',
    path: '/manure',
    collectionKey: 'manures',
    editParam: 'manure_id',
    title: 'Gnojiva',
    singular: 'Gnojivo',
    icon: '=',
    description: 'Tip i NPK vrijednosti.',
    display: ['name', 'type'],
    fields: [
      { name: 'name', label: 'Gnojivo', required: true },
      { name: 'type', label: 'Tip', type: 'select', options: manureTypeOptions, defaultValue: '0' },
      { name: 'n_kg', label: 'N', keyboardType: 'decimal-pad' },
      { name: 'p2O5_kg', label: 'P', keyboardType: 'decimal-pad' },
      { name: 'k20_kg', label: 'K', keyboardType: 'decimal-pad' },
    ],
  },
  {
    key: 'veterinaries',
    path: '/veterinary',
    collectionKey: 'veterinaries',
    editParam: 'veterinary_id',
    title: 'Veterinari',
    singular: 'Veterinar',
    icon: '+',
    description: 'Veterinarske stanice.',
    display: ['name', 'region', 'phone'],
    fields: [
      { name: 'region', label: 'Zupanija' },
      { name: 'name', label: 'Veterinar', required: true },
      { name: 'address', label: 'Adresa' },
      { name: 'phone', label: 'Telefon', keyboardType: 'phone-pad' },
    ],
  },
  {
    key: 'slaughteries',
    path: '/slaughtery',
    collectionKey: 'slaughteries',
    editParam: 'slaughtery_id',
    title: 'Klaonice',
    singular: 'Klaonica',
    icon: '||',
    description: 'Klaonice i JIBG brojevi.',
    display: ['name', 'jibg', 'city'],
    fields: [
      { name: 'jibg', label: 'JIBG' },
      { name: 'name', label: 'Klaonica', required: true },
      { name: 'address', label: 'Adresa' },
      { name: 'city', label: 'Mjesto' },
    ],
  },
];

const optionModules = moduleDefs.filter((item) =>
  ['fields', 'cultures', 'pesticides', 'livestock', 'products'].includes(item.key)
);

const getValue = (item, path) => {
  const keys = String(path || '').split('.');
  let current = item;
  keys.forEach((key) => {
    current = current?.[key];
  });
  return current ?? '';
};

const valueForField = (field, item = {}) => {
  const key = field.valueKey || field.name;
  const clean = key.replace(/\[\]$/, '');
  return item?.[clean] ?? item?.[key] ?? field.defaultValue ?? '';
};

const makeInitialValues = (module, item = {}) => {
  const values = {};
  module.fields.forEach((field) => {
    const current = valueForField(field, item);
    if (field.type === 'checkbox') {
      values[field.name] = current === true || current === 1 || current === '1';
    } else if (field.type === 'multiselect') {
      values[field.name] = Array.isArray(current)
        ? current.map((entry) => String(entry?.id ?? entry?.value ?? entry))
        : [];
    } else {
      values[field.name] = current === null || current === undefined ? '' : String(current);
    }
  });
  return values;
};

function FieldControl({ field, value, options, onChange, onOpenSelect }) {
  if (field.type === 'checkbox') {
    return (
      <TouchableOpacity style={styles.checkRow} onPress={() => onChange(!value)} activeOpacity={0.85}>
        <View style={[styles.checkbox, value && styles.checkboxActive]}>
          {value ? <Text style={styles.checkboxMark}>OK</Text> : null}
        </View>
        <Text style={styles.checkLabel}>{field.label}</Text>
      </TouchableOpacity>
    );
  }

  if (field.type === 'select' || field.type === 'multiselect') {
    const selected = Array.isArray(value) ? value : [value];
    const label = options
      .filter((option) => selected.map(String).includes(String(option.value)))
      .map((option) => option.label)
      .join(', ');

    return (
      <TouchableOpacity style={styles.input} onPress={onOpenSelect} activeOpacity={0.85}>
        <Text style={[styles.selectText, !label && styles.placeholderText]}>
          {label || 'Odaberi'}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <TextInput
      style={styles.input}
      value={value}
      onChangeText={onChange}
      placeholder={field.label}
      keyboardType={field.keyboardType || 'default'}
      autoCapitalize="sentences"
    />
  );
}

export default function AbPlusScreen({ onBack, renderTopBar, renderLicenseBanner }) {
  const [activeModuleKey, setActiveModuleKey] = useState(moduleDefs[0].key);
  const [items, setItems] = useState([]);
  const [options, setOptions] = useState({});
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [formVisible, setFormVisible] = useState(false);
  const [formValues, setFormValues] = useState({});
  const [saving, setSaving] = useState(false);
  const [selectField, setSelectField] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);

  const activeModule = useMemo(
    () => moduleDefs.find((module) => module.key === activeModuleKey) || moduleDefs[0],
    [activeModuleKey]
  );

  const loadOptions = useCallback(async () => {
    const data = await fetchAbPlusOptions(optionModules);
    setOptions(data);
  }, []);

  const loadList = useCallback(async (silent = false) => {
    try {
      if (silent) setRefreshing(true);
      else setLoading(true);
      setError('');
      const data = await fetchAbPlusList(activeModule);
      setItems(data);
    } catch (err) {
      setError(err?.message || 'AB+ podaci nisu dostupni.');
      setItems([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeModule]);

  useEffect(() => {
    loadOptions().catch(() => {});
  }, [loadOptions]);

  useEffect(() => {
    loadList(false);
  }, [loadList]);

  const getFieldOptions = (field) => {
    if (field.options) return field.options;
    const source = options[field.optionSource] || [];
    return source.map((item) => ({
      value: String(item.id ?? item.value ?? ''),
      label: String(getValue(item, field.optionLabel || 'name') || item.name || item.id || ''),
    }));
  };

  const openNewForm = () => {
    setEditingId(null);
    setFormValues(makeInitialValues(activeModule));
    setFormVisible(true);
  };

  const openEditForm = async (item) => {
    const id = item?.id;
    if (!id) return;

    try {
      setLoading(true);
      const data = await fetchAbPlusItem(activeModule, id);
      setEditingId(id);
      setFormValues(makeInitialValues(activeModule, data));
      setFormVisible(true);
    } catch (err) {
      ToastAndroid.show(err?.message || 'Zapis nije ucitan.', ToastAndroid.LONG);
    } finally {
      setLoading(false);
    }
  };

  const saveForm = async () => {
    const missing = activeModule.fields.find((field) => field.required && !formValues[field.name]);
    if (missing) {
      ToastAndroid.show(`Unesite: ${missing.label}`, ToastAndroid.SHORT);
      return;
    }

    try {
      setSaving(true);
      await saveAbPlusItem(activeModule, formValues, editingId);
      ToastAndroid.show('AB+ zapis je spremljen.', ToastAndroid.LONG);
      setFormVisible(false);
      await loadOptions();
      await loadList(true);
    } catch (err) {
      ToastAndroid.show(err?.message || 'Spremanje nije uspjelo.', ToastAndroid.LONG);
    } finally {
      setSaving(false);
    }
  };

  const renderItem = (item) => {
    const title =
      getValue(item, activeModule.display?.[0]) ||
      item.name ||
      item.title ||
      `${activeModule.singular} #${item.id || ''}`;
    const meta = (activeModule.display || [])
      .slice(1)
      .map((path) => getValue(item, path))
      .filter(Boolean)
      .join(' / ');

    return (
      <TouchableOpacity key={`${activeModule.key}-${item.id || title}`} style={styles.recordCard} onPress={() => openEditForm(item)} activeOpacity={0.88}>
        <Text style={styles.recordTitle}>{title}</Text>
        {meta ? <Text style={styles.recordMeta}>{meta}</Text> : null}
        <Text style={styles.recordAction}>Uredi native unos</Text>
      </TouchableOpacity>
    );
  };

  const selectedOptions = selectField ? getFieldOptions(selectField) : [];
  const selectedValues = Array.isArray(formValues[selectField?.name])
    ? formValues[selectField?.name].map(String)
    : [String(formValues[selectField?.name] ?? '')];
  const supportsCoordinates = activeModule.fields.some((field) => field.name === 'latitude')
    && activeModule.fields.some((field) => field.name === 'longitude');

  const fillCurrentLocation = async () => {
    try {
      setLocationLoading(true);

      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        ToastAndroid.show('Lokacija nije dopuštena.', ToastAndroid.LONG);
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setFormValues((prev) => ({
        ...prev,
        latitude: String(position.coords.latitude ?? ''),
        longitude: String(position.coords.longitude ?? ''),
      }));
      ToastAndroid.show('Lokacija je upisana u koordinate.', ToastAndroid.SHORT);
    } catch (err) {
      ToastAndroid.show(err?.message || 'Ne mogu dohvatiti lokaciju.', ToastAndroid.LONG);
    } finally {
      setLocationLoading(false);
    }
  };

  return (
    <View style={styles.safe}>
      {renderTopBar ? renderTopBar('AB+') : null}
      {renderLicenseBanner ? renderLicenseBanner() : null}

      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadList(true)} />}
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>Native AB+</Text>
          <Text style={styles.title}>Unosi iz Laravel aplikacije</Text>
          <Text style={styles.subtitle}>
            Liste i forme koriste postojece AB+ rute, bez otvaranja web sucelja za unos.
          </Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.moduleTabs}>
          {moduleDefs.map((module) => {
            const active = module.key === activeModule.key;
            return (
              <TouchableOpacity
                key={module.key}
                style={[styles.modulePill, active && styles.modulePillActive]}
                onPress={() => setActiveModuleKey(module.key)}
                activeOpacity={0.88}
              >
                <Text style={[styles.modulePillIcon, active && styles.modulePillTextActive]}>{module.icon}</Text>
                <Text style={[styles.modulePillText, active && styles.modulePillTextActive]}>{module.title}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <View style={styles.sectionCopy}>
            <Text style={styles.sectionTitle}>{activeModule.title}</Text>
            <Text style={styles.sectionDescription}>{activeModule.description}</Text>
          </View>
          <TouchableOpacity style={styles.addButton} onPress={openNewForm} activeOpacity={0.9}>
            <Text style={styles.addButtonText}>Novi unos</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.stateBox}>
            <ActivityIndicator size="large" color="#6f9226" />
            <Text style={styles.stateText}>Ucitavanje AB+ podataka...</Text>
          </View>
        ) : error ? (
          <View style={styles.stateBox}>
            <Text style={styles.errorTitle}>Nije moguce ucitati modul</Text>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={() => loadList(false)}>
              <Text style={styles.retryButtonText}>Pokusaj ponovno</Text>
            </TouchableOpacity>
          </View>
        ) : items.length ? (
          items.map(renderItem)
        ) : (
          <View style={styles.stateBox}>
            <Text style={styles.emptyTitle}>Nema zapisa</Text>
            <Text style={styles.stateText}>Dodajte prvi native unos za ovaj AB+ modul.</Text>
          </View>
        )}
      </ScrollView>

      <Modal visible={formVisible} animationType="slide" onRequestClose={() => setFormVisible(false)}>
        <View style={styles.modalScreen}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setFormVisible(false)} style={styles.modalClose} activeOpacity={0.85}>
              <Text style={styles.modalCloseText}>x</Text>
            </TouchableOpacity>
            <View style={styles.modalTitleWrap}>
              <Text style={styles.modalTitle}>{editingId ? `Uredi ${activeModule.singular}` : `Novi ${activeModule.singular}`}</Text>
              <Text style={styles.modalSubtitle}>AB+ native unos</Text>
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.formContent}>
            {supportsCoordinates ? (
              <TouchableOpacity
                style={[styles.locationButton, locationLoading && styles.saveButtonDisabled]}
                onPress={fillCurrentLocation}
                disabled={locationLoading}
                activeOpacity={0.9}
              >
                {locationLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.locationButtonText}>Koristi trenutnu lokaciju</Text>
                )}
              </TouchableOpacity>
            ) : null}

            {activeModule.fields.map((field) => (
              <View key={field.name} style={styles.fieldWrap}>
                {field.type !== 'checkbox' ? <Text style={styles.fieldLabel}>{field.label}</Text> : null}
                <FieldControl
                  field={field}
                  value={formValues[field.name]}
                  options={getFieldOptions(field)}
                  onChange={(value) => setFormValues((prev) => ({ ...prev, [field.name]: value }))}
                  onOpenSelect={() => setSelectField(field)}
                />
              </View>
            ))}

            <TouchableOpacity style={[styles.saveButton, saving && styles.saveButtonDisabled]} onPress={saveForm} disabled={saving} activeOpacity={0.9}>
              {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveButtonText}>Spremi u AB+</Text>}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>

      <Modal visible={!!selectField} transparent animationType="slide" onRequestClose={() => setSelectField(null)}>
        <View style={styles.sheetOverlay}>
          <Pressable style={styles.sheetBackdrop} onPress={() => setSelectField(null)} />
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>{selectField?.label || 'Odaberi'}</Text>
              <TouchableOpacity onPress={() => setSelectField(null)}>
                <Text style={styles.sheetClose}>x</Text>
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.sheetList}>
              {selectedOptions.map((option) => {
                const selected = selectedValues.includes(String(option.value));
                return (
                  <TouchableOpacity
                    key={`${selectField?.name}-${option.value}`}
                    style={[styles.sheetItem, selected && styles.sheetItemSelected]}
                    onPress={() => {
                      if (selectField?.type === 'multiselect') {
                        setFormValues((prev) => {
                          const current = Array.isArray(prev[selectField.name]) ? prev[selectField.name].map(String) : [];
                          const next = current.includes(String(option.value))
                            ? current.filter((value) => value !== String(option.value))
                            : [...current, String(option.value)];
                          return { ...prev, [selectField.name]: next };
                        });
                      } else {
                        setFormValues((prev) => ({ ...prev, [selectField.name]: String(option.value) }));
                        setSelectField(null);
                      }
                    }}
                    activeOpacity={0.85}
                  >
                    <Text style={[styles.sheetItemText, selected && styles.sheetItemTextSelected]}>{option.label}</Text>
                    {selected ? <Text style={styles.sheetCheck}>OK</Text> : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            {selectField?.type === 'multiselect' ? (
              <TouchableOpacity style={styles.sheetDone} onPress={() => setSelectField(null)} activeOpacity={0.9}>
                <Text style={styles.sheetDoneText}>Gotovo</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f4f6f8' },
  screen: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  header: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 14 },
  eyebrow: { color: '#6f9226', fontWeight: '800', fontSize: 12, textTransform: 'uppercase' },
  title: { color: '#172033', fontSize: 24, fontWeight: '900', marginTop: 4 },
  subtitle: { color: '#536174', marginTop: 8, lineHeight: 20 },
  moduleTabs: { paddingVertical: 6 },
  modulePill: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, marginRight: 8, borderWidth: 1, borderColor: '#e1e7ef' },
  modulePillActive: { backgroundColor: '#6f9226', borderColor: '#6f9226' },
  modulePillIcon: { color: '#172033', fontWeight: '900', marginRight: 6 },
  modulePillText: { color: '#172033', fontWeight: '800' },
  modulePillTextActive: { color: '#fff' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginTop: 12, marginBottom: 12 },
  sectionCopy: { flex: 1, paddingRight: 10 },
  sectionTitle: { color: '#172033', fontSize: 20, fontWeight: '900' },
  sectionDescription: { color: '#536174', marginTop: 3 },
  addButton: { backgroundColor: '#172033', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10 },
  addButtonText: { color: '#fff', fontWeight: '800' },
  recordCard: { backgroundColor: '#fff', borderRadius: 8, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#e4e9f0' },
  recordTitle: { color: '#172033', fontSize: 16, fontWeight: '900' },
  recordMeta: { color: '#536174', marginTop: 5 },
  recordAction: { color: '#6f9226', fontWeight: '800', marginTop: 10 },
  stateBox: { backgroundColor: '#fff', borderRadius: 8, padding: 18, alignItems: 'center', borderWidth: 1, borderColor: '#e4e9f0' },
  stateText: { color: '#536174', textAlign: 'center', marginTop: 8 },
  emptyTitle: { color: '#172033', fontSize: 18, fontWeight: '900' },
  errorTitle: { color: '#9b1c1c', fontSize: 18, fontWeight: '900' },
  errorText: { color: '#536174', textAlign: 'center', marginTop: 8 },
  retryButton: { backgroundColor: '#6f9226', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 10, marginTop: 12 },
  retryButtonText: { color: '#fff', fontWeight: '800' },
  locationButton: { minHeight: 48, borderRadius: 8, backgroundColor: '#6f9226', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  locationButtonText: { color: '#fff', fontWeight: '900' },
  modalScreen: { flex: 1, backgroundColor: '#f4f6f8' },
  modalHeader: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingTop: 16, paddingHorizontal: 16, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: '#e4e9f0' },
  modalClose: { width: 40, height: 40, borderRadius: 8, backgroundColor: '#edf2f7', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  modalCloseText: { color: '#172033', fontSize: 24, fontWeight: '900' },
  modalTitleWrap: { flex: 1 },
  modalTitle: { color: '#172033', fontSize: 18, fontWeight: '900' },
  modalSubtitle: { color: '#536174', marginTop: 2 },
  formContent: { padding: 16, paddingBottom: 28 },
  fieldWrap: { marginBottom: 13 },
  fieldLabel: { color: '#172033', fontWeight: '800', marginBottom: 6 },
  input: { minHeight: 48, borderRadius: 8, borderWidth: 1, borderColor: '#d7dee8', backgroundColor: '#fff', paddingHorizontal: 12, justifyContent: 'center', color: '#172033' },
  selectText: { color: '#172033', fontWeight: '700' },
  placeholderText: { color: '#8a97a8', fontWeight: '600' },
  checkRow: { flexDirection: 'row', alignItems: 'center', minHeight: 48, backgroundColor: '#fff', borderRadius: 8, paddingHorizontal: 12, borderWidth: 1, borderColor: '#d7dee8' },
  checkbox: { width: 24, height: 24, borderRadius: 6, borderWidth: 1, borderColor: '#9aa7b6', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  checkboxActive: { backgroundColor: '#6f9226', borderColor: '#6f9226' },
  checkboxMark: { color: '#fff', fontWeight: '900' },
  checkLabel: { color: '#172033', fontWeight: '800' },
  saveButton: { minHeight: 52, borderRadius: 8, backgroundColor: '#6f9226', alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  saveButtonDisabled: { opacity: 0.7 },
  saveButtonText: { color: '#fff', fontWeight: '900', fontSize: 16 },
  sheetOverlay: { flex: 1, justifyContent: 'flex-end' },
  sheetBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15, 23, 42, 0.42)' },
  sheet: { maxHeight: '78%', backgroundColor: '#fff', borderTopLeftRadius: 8, borderTopRightRadius: 8, paddingBottom: 16 },
  sheetHandle: { width: 42, height: 4, borderRadius: 2, backgroundColor: '#cbd5e1', alignSelf: 'center', marginTop: 10 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  sheetTitle: { flex: 1, color: '#172033', fontSize: 18, fontWeight: '900' },
  sheetClose: { color: '#172033', fontSize: 26, fontWeight: '900' },
  sheetList: { paddingHorizontal: 16, paddingBottom: 10 },
  sheetItem: { minHeight: 48, borderRadius: 8, borderWidth: 1, borderColor: '#e4e9f0', paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  sheetItemSelected: { borderColor: '#6f9226', backgroundColor: '#f2f7e8' },
  sheetItemText: { flex: 1, color: '#172033', fontWeight: '700' },
  sheetItemTextSelected: { color: '#4f711a' },
  sheetCheck: { color: '#4f711a', fontWeight: '900' },
  sheetDone: { backgroundColor: '#172033', borderRadius: 8, minHeight: 48, alignItems: 'center', justifyContent: 'center', marginHorizontal: 16 },
  sheetDoneText: { color: '#fff', fontWeight: '900' },
});
