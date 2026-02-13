import React, { useState } from 'react';
import { 
  StyleSheet, Text, View, TouchableOpacity, ScrollView, 
  SafeAreaView, StatusBar, Dimensions, TextInput, Alert, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// --- DATOS INICIALES (Simulando la base de datos SQL) ---
const INITIAL_USERS = [
  { id: 4, email: 'prueba@prueba.com', pass: '1234', nombre: 'Raúl', puntos: 70 },
];

const INITIAL_GROUPS = [
  { id: 1, nombre: "Grupo de Informaticos", codigo: "ND83Q" },
  { id: 2, nombre: "Los del pueblo", codigo: "PBL01" }
];

const INITIAL_RANKINGS = {
  1: [
    { id: 4, nombre: "Raúl", puntos: 70 },
    { id: 2, nombre: "lucas", puntos: 60 },
    { id: 3, nombre: "Guzmán", puntos: 45 },
  ],
  2: [
    { id: 8, nombre: "Pedro", puntos: 150 },
    { id: 4, nombre: "Raúl", puntos: 70 },
    { id: 10, nombre: "Juan", puntos: 90 },
  ]
};

export default function App() {
  const [screen, setScreen] = useState('AUTH'); 
  const [authMode, setAuthMode] = useState('LANDING'); 
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState(INITIAL_USERS);
  
  // Grupos en los que está el usuario actual (Al principio, Raúl está en 1 y 2, los nuevos en ninguno)
  const [userGroups, setUserGroups] = useState({ 4: [1, 2] }); 
  const [activeGroupId, setActiveGroupId] = useState(null);
  
  const [messages, setMessages] = useState([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [groupCode, setGroupCode] = useState('');

  // --- LÓGICA DE NEGOCIO ---
  const handleLogin = () => {
    const user = users.find(u => u.email === email && u.pass === password);
    if (user) {
      setCurrentUser(user);
      const groups = userGroups[user.id] || [];
      if (groups.length > 0) setActiveGroupId(groups[0]);
      setScreen('INICIO');
    } else {
      Alert.alert("Error", "Credenciales incorrectas.");
    }
  };

  const handleSignup = () => {
    if (!email || !password || !name) return;
    const newUser = { id: users.length + 5, email, pass: password, nombre: name, puntos: 0 };
    setUsers([...users, newUser]);
    setUserGroups({ ...userGroups, [newUser.id]: [] }); // Nuevo usuario nace sin grupos
    setCurrentUser(newUser);
    setScreen('INICIO');
  };

  const joinGroup = () => {
    const group = INITIAL_GROUPS.find(g => g.codigo.toUpperCase() === groupCode.toUpperCase());
    if (group) {
      const myGroups = userGroups[currentUser.id] || [];
      if (myGroups.includes(group.id)) {
        Alert.alert("Aviso", "Ya estás en este grupo.");
        return;
      }
      const updatedGroups = [...myGroups, group.id];
      setUserGroups({ ...userGroups, [currentUser.id]: updatedGroups });
      setActiveGroupId(group.id);
      setGroupCode('');
      setScreen('INICIO');
      Alert.alert("¡Éxito!", `Te has unido a: ${group.nombre}`);
    } else {
      Alert.alert("Error", "Código de grupo no válido.");
    }
  };

  // --- RENDERIZADO DE VISTAS ---

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {screen === 'AUTH' && (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.authContainer}>
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={{ width: '100%', alignItems: 'center' }}>
              <Ionicons name="ribbon" size={100} color="#ff3b30" />
              <Text style={styles.logoText}>WARQUEST</Text>
              {authMode === 'LANDING' ? (
                <View style={styles.formContainer}>
                   <TouchableOpacity style={styles.authBtn} onPress={() => setAuthMode('SIGNUP')}><Text style={styles.authBtnText}>Crear cuenta</Text></TouchableOpacity>
                   <TouchableOpacity style={styles.authBtn} onPress={() => setAuthMode('LOGIN')}><Text style={styles.authBtnText}>Iniciar sesión</Text></TouchableOpacity>
                </View>
              ) : (
                <View style={styles.formContainer}>
                  <Text style={styles.formTitle}>{authMode === 'LOGIN' ? 'INICIAR SESIÓN' : 'NUEVA CUENTA'}</Text>
                  {authMode === 'SIGNUP' && <TextInput style={styles.input} placeholder="Tu Nombre" placeholderTextColor="#888" value={name} onChangeText={setName} />}
                  <TextInput style={styles.input} placeholder="Email" placeholderTextColor="#888" value={email} onChangeText={setEmail} autoCapitalize="none" />
                  <TextInput style={styles.input} placeholder="Contraseña" placeholderTextColor="#888" secureTextEntry value={password} onChangeText={setPassword} />
                  <TouchableOpacity style={styles.authBtnHighlight} onPress={authMode === 'LOGIN' ? handleLogin : handleSignup}><Text style={styles.authBtnText}>ENTRAR</Text></TouchableOpacity>
                  <TouchableOpacity onPress={() => setAuthMode('LANDING')}><Text style={styles.backLink}>Volver</Text></TouchableOpacity>
                </View>
              )}
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      )}

      {screen === 'INICIO' && (
        <View style={styles.mainContainer}>
          <Text style={styles.welcomeText}>Hola, {currentUser?.nombre}</Text>
          
          {(userGroups[currentUser?.id] || []).length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="people-outline" size={80} color="#555" />
              <Text style={styles.emptyText}>No estás en ningún grupo todavía.</Text>
              <TouchableOpacity style={styles.authBtnHighlight} onPress={() => setScreen('ADD_GROUP')}>
                <Text style={styles.authBtnText}>UNIRSE A UN GRUPO</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View style={styles.groupTabs}>
                {(userGroups[currentUser?.id] || []).map(gid => {
                  const g = INITIAL_GROUPS.find(gr => gr.id === gid);
                  return (
                    <TouchableOpacity key={gid} style={[styles.groupTab, activeGroupId === gid && styles.groupTabActive]} onPress={() => setActiveGroupId(gid)}>
                      <Text style={styles.groupTabText}>{g?.nombre}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <View style={styles.tableHeader}><Text style={styles.tableHeaderText}>Rango</Text><Text style={styles.tableHeaderText}>Puntos</Text></View>
              <ScrollView>
                {(INITIAL_RANKINGS[activeGroupId] || []).map((p, idx) => (
                  <View key={idx} style={styles.tableRow}>
                    <Text style={[styles.rowText, p.nombre === currentUser?.nombre && styles.highlightText]}>{idx+1}º {p.nombre}</Text>
                    <Text style={[styles.rowText, p.nombre === currentUser?.nombre && styles.highlightText]}>{p.puntos} Pts</Text>
                  </View>
                ))}
              </ScrollView>
            </>
          )}
        </View>
      )}

      {screen === 'ADD_GROUP' && (
        <View style={styles.mainContainer}>
          <Text style={styles.screenTitleText}>Nuevo Grupo</Text>
          <Text style={styles.logoSubtext}>Introduce el código del grupo para unirte a la batalla.</Text>
          <TextInput 
            style={styles.input} 
            placeholder="CÓDIGO (ej: ND83Q)" 
            placeholderTextColor="#888" 
            autoCapitalize="characters"
            value={groupCode}
            onChangeText={setGroupCode}
          />
          <TouchableOpacity style={styles.authBtnHighlight} onPress={joinGroup}>
            <Text style={styles.authBtnText}>UNIRSE AL GRUPO</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setScreen('INICIO')}>
            <Text style={styles.backLink}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      )}

      {screen === 'RETOS' && (
        <View style={styles.mainContainer}>
          <Text style={styles.screenTitleText}>Retos</Text>
          <ScrollView contentContainerStyle={styles.retosGrid}>
            {MOCK_DATA.retos.map(r => (
              <TouchableOpacity key={r.id} style={styles.retoCard} onPress={() => Alert.alert("Reto", r.texto)}>
                <Text style={styles.retoNivel}>{r.nivel}</Text>
                <View style={styles.retoBody}><Text style={styles.retoText}>{r.texto}</Text><Text style={styles.retoPuntos}>+{r.puntos}</Text></View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {screen === 'PERFIL' && (
        <View style={styles.mainContainer}>
          <View style={styles.profileHeader}>
            <View style={styles.avatarCircle}><Ionicons name="person" size={80} color="#888" /></View>
            <Text style={styles.profileName}>{currentUser?.nombre}</Text>
            <TouchableOpacity onPress={() => setScreen('ADD_GROUP')} style={styles.addBtnSmall}>
              <Text style={{color:'#fff'}}>+ Añadir Grupo</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setScreen('AUTH')}><Text style={{color: '#ff3b30', marginTop: 30}}>Cerrar Sesión</Text></TouchableOpacity>
          </View>
        </View>
      )}

      {screen !== 'AUTH' && (
        <View style={styles.navBar}>
          <TouchableOpacity onPress={() => setScreen('INICIO')} style={styles.navItem}><Ionicons name="home" size={26} color={screen === 'INICIO' ? '#fff' : '#888'} /><Text style={styles.navText}>Inicio</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => setScreen('RETOS')} style={styles.navItem}><Ionicons name="target" size={26} color={screen === 'RETOS' ? '#fff' : '#888'} /><Text style={styles.navText}>Retos</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => setScreen('ADD_GROUP')} style={styles.navItem}><Ionicons name="add-circle" size={26} color={screen === 'ADD_GROUP' ? '#fff' : '#888'} /><Text style={styles.navText}>Grupos</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => setScreen('PERFIL')} style={styles.navItem}><Ionicons name="person" size={26} color={screen === 'PERFIL' ? '#fff' : '#888'} /><Text style={styles.navText}>Perfil</Text></TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

// Estilos resumidos para brevedad
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1b2d4f' },
  authContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  logoText: { fontSize: 44, fontWeight: 'bold', color: '#fff', marginBottom: 10 },
  logoSubtext: { color: '#ccc', textAlign: 'center', marginBottom: 30, paddingHorizontal: 20 },
  formContainer: { width: '100%', alignItems: 'center' },
  formTitle: { color: '#fff', fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  input: { backgroundColor: 'rgba(255,255,255,0.1)', width: '90%', padding: 18, borderRadius: 15, color: '#fff', marginBottom: 15, borderWidth: 1, borderColor: '#333' },
  authBtn: { backgroundColor: '#ff3b30', width: '85%', padding: 18, borderRadius: 25, marginBottom: 15, alignItems: 'center' },
  authBtnHighlight: { backgroundColor: '#ff3b30', width: '90%', padding: 18, borderRadius: 15, alignItems: 'center', marginTop: 10 },
  authBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
  backLink: { color: '#888', marginTop: 20 },
  mainContainer: { flex: 1, padding: 20, paddingTop: 40, paddingBottom: 100 },
  welcomeText: { fontSize: 48, fontWeight: 'bold', color: '#fff', marginBottom: 30, textAlign: 'center' },
  screenTitleText: { fontSize: 36, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginBottom: 20 },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: '#888', marginVertical: 20, fontSize: 16 },
  groupTabs: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  groupTab: { padding: 10, borderWidth: 1, borderColor: '#ff3b30', borderRadius: 10 },
  groupTabActive: { backgroundColor: '#ff3b30' },
  groupTabText: { color: '#fff', fontSize: 12 },
  tableHeader: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#ff3b30', padding: 12, borderRadius: 15, marginBottom: 10 },
  tableHeaderText: { color: '#fff', fontWeight: 'bold' },
  tableRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, borderBottomWidth: 1, borderBottomColor: '#253755' },
  rowText: { color: '#fff', fontSize: 18 },
  highlightText: { color: '#00ff00', fontWeight: 'bold' },
  retosGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  retoCard: { width: '48%', backgroundColor: '#ff3b30', borderRadius: 20, padding: 15, marginBottom: 15, height: 180 },
  retoNivel: { color: '#fff', fontWeight: 'bold', textAlign: 'center' },
  retoBody: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  retoText: { color: '#fff', textAlign: 'center', fontSize: 14, fontWeight: 'bold' },
  retoPuntos: { color: '#fff', fontWeight: 'bold', marginTop: 5 },
  profileHeader: { alignItems: 'center' },
  avatarCircle: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  profileName: { fontSize: 32, color: '#fff', fontWeight: 'bold', marginBottom: 10 },
  addBtnSmall: { backgroundColor: '#2d9e6d', padding: 10, borderRadius: 10, marginTop: 10 },
  navBar: { flexDirection: 'row', backgroundColor: '#013134', height: 90, paddingBottom: 20, justifyContent: 'space-around', alignItems: 'center', position: 'absolute', bottom: 0, width: '100%'},
  navItem: { alignItems: 'center' },
  navText: { color: '#888', fontSize: 10, marginTop: 4 }
});

const MOCK_DATA = {
  retos: [
    { id: 1, nivel: "Facil", texto: "Haz un dibujo del compañero", puntos: 5 },
    { id: 2, nivel: "Medio", texto: "Canta una canción", puntos: 10 },
    { id: 3, nivel: "Dificil", texto: "Video de experimento", puntos: 15 },
    { id: 4, nivel: "Extremo", texto: "Trend viral tiktok", puntos: 20 },
  ]
};
