import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, TouchableOpacity, ScrollView, 
  SafeAreaView, StatusBar, Dimensions, TextInput, Alert, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// IP LOCAL DE TU ORDENADOR PARA QUE EL MÓVIL PUEDA ENTRAR AL SERVIDOR
const API_URL = 'http://192.168.1.135:3000/api';

export default function App() {
  const [screen, setScreen] = useState('AUTH'); 
  const [authMode, setAuthMode] = useState('LANDING'); 
  const [currentUser, setCurrentUser] = useState(null);
  
  // -- ESTADOS QUE SE LLENAN DESDE MYSQL --
  const [users, setUsers] = useState([]);
  const [retosBD, setRetosBD] = useState([]); 
  const [gruposBD, setGruposBD] = useState([]);
  const [userGroups, setUserGroups] = useState({}); // { id_user: [id_grupo1, id_grupo2] }
  const [rankings, setRankings] = useState({});     // { id_grupo: [ {id, nombre, puntos}, ... ] }
  
  const [activeGroupId, setActiveGroupId] = useState(null);
  const [messages, setMessages] = useState([]);
  
  // Campos de formulario
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [groupCode, setGroupCode] = useState('');

  // --- CARGA DE DATOS AL ABRIR LA APP ---
  useEffect(() => {
    // Hacemos 5 peticiones simultáneas a tu Backend XAMPP
    Promise.all([
      fetch(`${API_URL}/usuarios`).then(r => r.json()),
      fetch(`${API_URL}/retos`).then(r => r.json()),
      fetch(`${API_URL}/grupos`).then(r => r.json()),
      fetch(`${API_URL}/miembros`).then(r => r.json()),
      fetch(`${API_URL}/puntos`).then(r => r.json())
    ])
    .then(([usuariosData, retosData, gruposData, miembrosData, puntosData]) => {
      
      // 1. Adaptar Puntos Activos
      const mapaPuntos = {};
      puntosData.forEach(p => mapaPuntos[p.id_user] = parseInt(p.total_puntos));

      // 2. Adaptar Usuarios de la BD
      const usuariosObj = usuariosData.map(u => ({
        id: u.id_user,
        email: u.email,
        pass: u.pass_hash,
        nombre: u.nombre,
        puntos: mapaPuntos[u.id_user] || 0
      }));
      setUsers(usuariosObj);

      // 3. Adaptar Retos
      const retosObj = retosData.map(r => ({
        id: r.id_reto,
        nivel: r.dificultad,
        texto: r.nombre_reto + "\n" + r.descripcion_reto,
        puntos: r.puntos_reto
      }));
      setRetosBD(retosObj);

      // 4. Adaptar Grupos
      const gruposObj = gruposData.map(g => ({
        id: g.id_grupo,
        nombre: g.nombre_grupo,
        codigo: g.code_grupo
      }));
      setGruposBD(gruposObj);

      // 5. Lógica de Miembros y Rankings
      const tempUserGroups = {};
      const tempRankings = {};
      
      miembrosData.forEach(m => {
        // Guardar a qué grupos pertenece cada usuario
        if (!tempUserGroups[m.id_user]) tempUserGroups[m.id_user] = [];
        tempUserGroups[m.id_user].push(m.id_grupo);

        // Guardar los usuarios dentro de cada grupo para el Ranking
        if (!tempRankings[m.id_grupo]) tempRankings[m.id_grupo] = [];
        const usuarioEncontrado = usuariosObj.find(u => u.id === m.id_user);
        if (usuarioEncontrado) {
           tempRankings[m.id_grupo].push(usuarioEncontrado);
        }
      });

      // Ordenar a los guerreros por puntos (De mayor a menor)
      Object.keys(tempRankings).forEach(gId => {
        tempRankings[gId].sort((a,b) => b.puntos - a.puntos);
      });

      setUserGroups(tempUserGroups);
      setRankings(tempRankings);

    })
    .catch(err => {
      console.log('Error fatal conectando a MySQL:', err);
      Alert.alert("Error de Conexión", "No hemos podido conectar con XAMPP. Revisa si el servidor Node está encendido.");
    });
  }, []);

  // --- LÓGICA DE NEGOCIO ---
  const handleLogin = () => {
    const user = users.find(u => u.email === email && u.pass === password);
    if (user) {
      setCurrentUser(user);
      const misGrupos = userGroups[user.id] || [];
      if (misGrupos.length > 0) setActiveGroupId(misGrupos[0]);
      setScreen('INICIO');
    } else {
      Alert.alert("Acceso Denegado", "Email o contraseña incorrectos en la base de datos.");
    }
  };

  const handleSignup = () => {
    if (!email || !password || !name) {
      Alert.alert("Error", "Rellena todos los campos.");
      return;
    }
    
    // Petición Real POST a Node.js para guardar en XAMPP
    fetch(`${API_URL}/registro`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password, nombre: name })
    })
    .then(res => res.json())
    .then(data => {
      if (data.error) {
        Alert.alert("Fallo en Base de Datos", data.error);
        return;
      }
      
      // Si MySQL dice 'Ok', creamos el usuario en la vista actual
      const newUser = { 
        id: data.id, // Este es el ID generado automáticamente por la BD
        email, 
        pass: password, 
        nombre: name, 
        puntos: 0 
      };
      
      setUsers([...users, newUser]);
      setUserGroups({ ...userGroups, [newUser.id]: [] }); // Empieza sin facción
      setCurrentUser(newUser);
      setScreen('INICIO');
      Alert.alert("¡Soldado en filas!", "Tu usuario se ha guardado en la Base de Datos de manera permanente.");
    })
    .catch(err => {
      console.log('Error de Registro:', err);
      Alert.alert("Error", "El servidor no responde. ¿Sigue encendido el Node.js?");
    });
  };

  const joinGroup = () => {
    const grupoEncontrado = gruposBD.find(g => g.codigo.toUpperCase() === groupCode.toUpperCase());
    if (grupoEncontrado) {
      const misGrupos = userGroups[currentUser.id] || [];
      if (misGrupos.includes(grupoEncontrado.id)) {
        Alert.alert("Aviso", "Ya eres miembro de este grupo.");
        return;
      }
      
      const gruposActualizados = [...misGrupos, grupoEncontrado.id];
      setUserGroups({ ...userGroups, [currentUser.id]: gruposActualizados });
      setActiveGroupId(grupoEncontrado.id);
      
      // Añadir temporalmente al ranking visual
      const nuevoRanking = rankings[grupoEncontrado.id] || [];
      setRankings({
        ...rankings,
        [grupoEncontrado.id]: [...nuevoRanking, currentUser].sort((a,b) => b.puntos - a.puntos)
      });

      setGroupCode('');
      setScreen('INICIO');
      Alert.alert("¡Reclutado!", `Has entrado en: ${grupoEncontrado.nombre}`);
    } else {
      Alert.alert("Error", "No existe ningún grupo con ese código en MySQL.");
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
                  {authMode === 'SIGNUP' && <TextInput style={styles.input} placeholder="Tu Nombre de Guerra" placeholderTextColor="#888" value={name} onChangeText={setName} />}
                  <TextInput style={styles.input} placeholder="Email" placeholderTextColor="#888" value={email} onChangeText={setEmail} autoCapitalize="none" />
                  <TextInput style={styles.input} placeholder="Contraseña" placeholderTextColor="#888" secureTextEntry value={password} onChangeText={setPassword} />
                  <TouchableOpacity style={styles.authBtnHighlight} onPress={authMode === 'LOGIN' ? handleLogin : handleSignup}><Text style={styles.authBtnText}>ENTRAR</Text></TouchableOpacity>
                  <TouchableOpacity onPress={() => setAuthMode('LANDING')}><Text style={styles.backLink}>Cancelar</Text></TouchableOpacity>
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
              <Text style={styles.emptyText}>Soldado, todavía no tienes facción.</Text>
              <TouchableOpacity style={styles.authBtnHighlight} onPress={() => setScreen('ADD_GROUP')}>
                <Text style={styles.authBtnText}>UNIRSE A UN GRUPO</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View style={styles.groupTabs}>
                {(userGroups[currentUser?.id] || []).map(gid => {
                  const g = gruposBD.find(gr => gr.id === gid);
                  return (
                    <TouchableOpacity key={gid} style={[styles.groupTab, activeGroupId === gid && styles.groupTabActive]} onPress={() => setActiveGroupId(gid)}>
                      <Text style={styles.groupTabText}>{g?.nombre}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <View style={styles.tableHeader}><Text style={styles.tableHeaderText}>Rango</Text><Text style={styles.tableHeaderText}>Puntos</Text></View>
              <ScrollView>
                {(rankings[activeGroupId] || []).map((p, idx) => (
                  <View key={idx} style={styles.tableRow}>
                    <Text style={[styles.rowText, p.nombre === currentUser?.nombre && styles.highlightText]}>
                      {idx === 0 ? '👑 ' : `${idx+1}º `}{p.nombre}
                    </Text>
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
          <Text style={styles.screenTitleText}>Punto de Incursión</Text>
          <Text style={styles.logoSubtext}>Introduce el código de identificación de la escuadra a la que quieres unirte.</Text>
          <TextInput 
            style={styles.input} 
            placeholder="CÓDIGO SECRETO (ej: ND83Q)" 
            placeholderTextColor="#888" 
            autoCapitalize="characters"
            value={groupCode}
            onChangeText={setGroupCode}
          />
          <TouchableOpacity style={styles.authBtnHighlight} onPress={joinGroup}>
            <Text style={styles.authBtnText}>UNIRSE AL BATALLÓN</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setScreen('INICIO')}>
            <Text style={styles.backLink}>Volver a la Base</Text>
          </TouchableOpacity>
        </View>
      )}

      {screen === 'RETOS' && (
        <View style={styles.mainContainer}>
          <Text style={styles.screenTitleText}>Misiones Activas</Text>
          <ScrollView contentContainerStyle={styles.retosGrid}>
            {retosBD.map(r => (
              <TouchableOpacity key={r.id} style={styles.retoCard} onPress={() => Alert.alert("Confirmar", "¿Declaras que has completado esta misión?")}>
                <Text style={styles.retoNivel}>{r.nivel.toUpperCase()}</Text>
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
            <Text style={{color: '#ff3b30', fontSize: 18, marginBottom: 20}}>{currentUser?.puntos} Puntos Totales</Text>
            <TouchableOpacity onPress={() => setScreen('ADD_GROUP')} style={styles.addBtnSmall}>
              <Text style={{color:'#fff', fontWeight: 'bold'}}>+ Ingresar en Nuevo Grupo</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { setScreen('AUTH'); setCurrentUser(null); }}><Text style={{color: '#888', marginTop: 40}}>Abandonar Cuartel (Cerrar Sesión)</Text></TouchableOpacity>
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

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1b2d4f' },
  authContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  logoText: { fontSize: 44, fontWeight: 'bold', color: '#fff', marginBottom: 10 },
  logoSubtext: { color: '#ccc', textAlign: 'center', marginBottom: 30, paddingHorizontal: 20, fontSize: 16 },
  formContainer: { width: '100%', alignItems: 'center' },
  formTitle: { color: '#fff', fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  input: { backgroundColor: 'rgba(255,255,255,0.1)', width: '90%', padding: 18, borderRadius: 15, color: '#fff', marginBottom: 15, borderWidth: 1, borderColor: '#333' },
  authBtn: { backgroundColor: '#ff3b30', width: '85%', padding: 18, borderRadius: 25, marginBottom: 15, alignItems: 'center' },
  authBtnHighlight: { backgroundColor: '#ff3b30', width: '90%', padding: 18, borderRadius: 15, alignItems: 'center', marginTop: 10 },
  authBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
  backLink: { color: '#888', marginTop: 20, fontSize: 16 },
  mainContainer: { flex: 1, padding: 20, paddingTop: 40, paddingBottom: 100 },
  welcomeText: { fontSize: 42, fontWeight: 'bold', color: '#fff', marginBottom: 20, textAlign: 'center' },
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
  retoCard: { width: '48%', backgroundColor: '#ff3b30', borderRadius: 20, padding: 15, marginBottom: 15, height: 200 },
  retoNivel: { color: '#fff', fontWeight: 'bold', textAlign: 'center', marginBottom: 10 },
  retoBody: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  retoText: { color: '#fff', textAlign: 'center', fontSize: 14, fontWeight: 'bold' },
  retoPuntos: { color: '#FFD700', fontWeight: 'bold', marginTop: 10, fontSize: 18 },
  profileHeader: { alignItems: 'center' },
  avatarCircle: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  profileName: { fontSize: 32, color: '#fff', fontWeight: 'bold', marginBottom: 5 },
  addBtnSmall: { backgroundColor: '#2d9e6d', padding: 15, borderRadius: 10, marginTop: 10, width: '80%', alignItems: 'center' },
  navBar: { flexDirection: 'row', backgroundColor: '#013134', height: 90, paddingBottom: 20, justifyContent: 'space-around', alignItems: 'center', position: 'absolute', bottom: 0, width: '100%'},
  navItem: { alignItems: 'center' },
  navText: { color: '#888', fontSize: 10, marginTop: 4 }
});
