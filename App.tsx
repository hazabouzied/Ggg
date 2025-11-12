
import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Platform, Alert, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';

const Stack = createNativeStackNavigator();

const GOLD = '#C5B358';
const Panel = '#111111';
const FG = '#FFFFFF';
const BG = '#000000';

function HomeScreen({ navigation }: any) {
  const [lang, setLang] = useState<'en'|'ar'>('en');
  const [type, setType] = useState<'hourly'|'oneway'|'airport'>('oneway');
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [flight, setFlight] = useState('');
  const [vehicle, setVehicle] = useState<'Escalade'|'S580'|'Sprinter'>('Escalade');
  const [price, setPrice] = useState<number|undefined>();

  const t = (en:string, ar:string) => lang==='en'? en : ar;

  async function quote(){
    // Simple client-side estimate to avoid extra API setup
    const base = type==='hourly'? 120 : type==='airport'? 150 : 130;
    const mult = vehicle==='Escalade'? 1.2 : vehicle==='Sprinter'? 1.4 : 1.0;
    const est = Math.round(base * mult);
    setPrice(est);
  }

  async function book(){
    try{
      const api = process.env.EXPO_PUBLIC_FUNCTIONS_BASE_URL || '';
      if(!api) throw new Error('Missing EXPO_PUBLIC_FUNCTIONS_BASE_URL');
      const res = await fetch(api.replace(/\/$/, '') + '/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, pickup, dropoff, flight, vehicle, lang, source: 'expo' })
      });
      const data = await res.json();
      navigation.navigate('Result', { id: data.id, price });
    }catch(e:any){
      Alert.alert('Error', e.message);
    }
  }

  const Input = (props: any) => (
    <TextInput
      placeholderTextColor="#9aa"
      {...props}
      style={[styles.input, props.style]}
    />
  );

  const Pill = ({ value, onPress, active, label }: any) => (
    <TouchableOpacity onPress={onPress} style={[styles.pill, active && { backgroundColor: GOLD }]}>
      <Text style={{ color: active ? '#000' : FG, fontWeight: '600' }}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: BG }} contentContainerStyle={{ padding: 16 }}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Text style={styles.logo}>RITZ®</Text>
        <TouchableOpacity onPress={()=> setLang(lang==='en'?'ar':'en')}>
          <Text style={styles.lang}>{lang==='en'?'AR':'EN'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>{t('Book Your Luxury Ride','احجز رحلتك الفاخرة')}</Text>

        <Text style={styles.label}>{t('Booking Type','نوع الحجز')}</Text>
        <View style={{ flexDirection:'row', gap:8, marginBottom:12 }}>
          <Pill label={t('Hourly','بالساعة')} active={type==='hourly'} onPress={()=>setType('hourly')} />
          <Pill label={t('One-Way','اتجاه واحد')} active={type==='oneway'} onPress={()=>setType('oneway')} />
          <Pill label={t('Airport','المطار')} active={type==='airport'} onPress={()=>setType('airport')} />
        </View>

        <Text style={styles.label}>{t('Vehicle','المركبة')}</Text>
        <View style={{ flexDirection:'row', gap:8, marginBottom:12 }}>
          <Pill label="Escalade" active={vehicle==='Escalade'} onPress={()=>setVehicle('Escalade')} />
          <Pill label="S580" active={vehicle==='S580'} onPress={()=>setVehicle('S580')} />
          <Pill label="Sprinter" active={vehicle==='Sprinter'} onPress={()=>setVehicle('Sprinter')} />
        </View>

        <Text style={styles.label}>{t('Pickup','الاستلام')}</Text>
        <Input placeholder={t('Address or place','عنوان أو موقع')} value={pickup} onChangeText={setPickup} />

        <Text style={styles.label}>{t('Drop-off','الوجهة')}</Text>
        <Input placeholder={t('Address or place','عنوان أو موقع')} value={dropoff} onChangeText={setDropoff} />

        {type==='airport' && <>
          <Text style={styles.label}>{t('Flight Number','رقم الرحلة')}</Text>
          <Input placeholder="DL 1234" value={flight} onChangeText={setFlight} />
        </>}

        <View style={{ flexDirection:'row', alignItems:'center', gap:10, marginTop:12 }}>
          <TouchableOpacity style={styles.button} onPress={quote}><Text style={styles.buttonText}>{t('Get Quote','احصل على السعر')}</Text></TouchableOpacity>
          {price!==undefined && <Text style={{ color: GOLD }}>{t('Estimated: ','تقديري: ')}${price}</Text>}
          <View style={{ flex:1 }} />
          <TouchableOpacity style={styles.button} onPress={book}><Text style={styles.buttonText}>{t('Confirm','تأكيد')}</Text></TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

function ResultScreen({ route, navigation }: any) {
  const { id, price } = route.params || {};
  return (
    <View style={{ flex:1, backgroundColor: '#000', padding: 24 }}>
      <Text style={{ color:'#C5B358', fontSize:28, fontWeight:'700', marginBottom: 8 }}>Booking Confirmed</Text>
      <Text style={{ color:'#fff', fontSize:16, marginBottom: 6 }}>ID: {id || '-'}</Text>
      <Text style={{ color:'#fff', fontSize:16, marginBottom: 24 }}>Estimated Price: ${price ?? '-'}</Text>
      <TouchableOpacity onPress={()=>navigation.popToTop()} style={styles.button}>
        <Text style={styles.buttonText}>Back to Home</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function App(){
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerStyle:{ backgroundColor: '#000' }, headerTitleStyle:{ color:'#fff' }, headerTintColor:'#fff' }}>
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'RITZ®' }} />
        <Stack.Screen name="Result" component={ResultScreen} options={{ title: 'Your Trip' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginBottom:12 },
  logo: { color: GOLD, fontSize: 24, fontWeight: '800' },
  lang: { color: '#fff', fontSize: 14 },
  card: { backgroundColor: Panel, borderColor: '#1f1f1f', borderWidth: 1, borderRadius: 16, padding: 16 },
  title: { color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 8 },
  label: { color: '#ddd', fontSize: 12, marginBottom: 6, marginTop: 6 },
  input: { backgroundColor: '#0b0b0b', color: '#fff', borderRadius: 10, borderWidth: 1, borderColor: '#1f1f1f', paddingHorizontal: 12, paddingVertical: Platform.select({ ios: 12, android: 10 }) as number, marginBottom: 8 },
  button: { backgroundColor: GOLD, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12 },
  buttonText: { color: '#000', fontWeight: '700' },
  pill: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, backgroundColor: '#1b1b1b', borderWidth:1, borderColor:'#2a2a2a' },
});
