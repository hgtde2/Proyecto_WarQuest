import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, Text, View, TouchableOpacity, ScrollView, 
  SafeAreaView, StatusBar, Dimensions, TextInput, Alert, KeyboardAvoidingView, Platform, 
  TouchableWithoutFeedback, Keyboard, Image, Modal
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Video, ResizeMode } from 'expo-av';

const { width, height } = Dimensions.get('window');
const API_URL = 'http://192.168.1.135:3000/api';
const UPLOADS_URL = 'http://192.168.1.135:3000/uploads';

export default function App() {
  const [screen, setScreen] = useState('AUTH'); 
  const [authMode, setAuthMode] = useState('LOGIN'); 
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [randomRetos, setRandomRetos] = useState([]); 
  const [gruposBD, setGruposBD] = useState([]);
  const [userGroups, setUserGroups] = useState({});
  const [rankings, setRankings] = useState({});
  const [messages, setMessages] = useState([]);
  const [activeGroupId, setActiveGroupId] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState(''); 
  const [msgInput, setMsgInput] = useState('');
  const [groupCode, setGroupCode] = useState('');
  const [newGroupName, setNewGroupName] = useState('');
  const [viewingFile, setViewingFile] = useState(null);
  const scrollViewRef = useRef();
  const videoRef = useRef(null);

  useEffect(() => { cargarTodo(); }, []);

  const cargarTodo = (idGrupoForzar = null) => {
    Promise.all([
      fetch(`${API_URL}/usuarios`).then(r => r.json()).catch(() => []),
      fetch(`${API_URL}/retos`).then(r => r.json()).catch(() => []),
      fetch(`${API_URL}/grupos`).then(r => r.json()).catch(() => []),
      fetch(`${API_URL}/miembros`).then(r => r.json()).catch(() => []),
      fetch(`${API_URL}/puntos`).then(r => r.json()).catch(() => [])
    ])
    .then(([usuariosData, retosData, gruposData, miembrosData, puntosData]) => {
      const mapaPuntos = {};
      if (Array.isArray(puntosData)) puntosData.forEach(p => mapaPuntos[p.id_user] = parseInt(p.total_puntos));
      const usuariosObj = Array.isArray(usuariosData) ? usuariosData.map(u => ({ id: u.id_user, email: u.email, pass: u.pass_hash, nombre: u.nombre, puntos: mapaPuntos[u.id_user] || 0 })) : [];
      setUsers(usuariosObj);

      if (Array.isArray(retosData) && randomRetos.length === 0) {
        const levels = ['easy', 'medium', 'hard', 'extreme'];
        const selected = [];
        levels.forEach(lvl => {
          const matching = retosData.filter(r => r.dificultad === lvl);
          if (matching.length > 0) {
            const rand = matching[Math.floor(Math.random() * matching.length)];
            selected.push({ id: rand.id_reto, nivel: rand.dificultad, texto: rand.nombre_reto + "\n" + rand.descripcion_reto, puntos: rand.puntos_reto });
          }
        });
        setRandomRetos(selected);
      }

      setGruposBD(Array.isArray(gruposData) ? gruposData.map(g => ({ id: g.id_grupo, nombre: g.nombre_grupo, codigo: g.code_grupo })) : []);
      
      const tempUserGroups = {}; const tempRankings = {};
      if (Array.isArray(miembrosData)) {
        miembrosData.forEach(m => {
          if (!tempUserGroups[m.id_user]) tempUserGroups[m.id_user] = [];
          tempUserGroups[m.id_user].push(m.id_grupo);
          if (!tempRankings[m.id_grupo]) tempRankings[m.id_grupo] = [];
          const u = usuariosObj.find(us => us.id === m.id_user);
          if (u) tempRankings[m.id_grupo].push(u);
        });
      }
      Object.keys(tempRankings).forEach(gid => tempRankings[gid].sort((a,b) => b.puntos - a.puntos));
      setUserGroups(tempUserGroups); setRankings(tempRankings);
      
      if (currentUser) { const updated = usuariosObj.find(u => u.id === currentUser.id); if (updated) setCurrentUser(updated); }
      
      if (idGrupoForzar) {
        setActiveGroupId(idGrupoForzar);
      } else if (!activeGroupId && currentUser && tempUserGroups[currentUser.id]?.length > 0) {
        setActiveGroupId(tempUserGroups[currentUser.id][0]);
      }
    }).catch(e => console.log("Error de carga:", e));
  };

  useEffect(() => {
    if (activeGroupId && screen === 'CHAT') {
      const timer = setInterval(fetchMessages, 3000);
      fetchMessages();
      return () => clearInterval(timer);
    }
  }, [activeGroupId, screen]);

  const fetchMessages = () => {
    if (!activeGroupId) return;
    fetch(`${API_URL}/mensajes/${activeGroupId}`).then(r => r.json()).then(data => { if(Array.isArray(data)) setMessages(data); });
  };

  const handleSendMessage = () => {
    if (!msgInput.trim() || !activeGroupId) return;
    fetch(`${API_URL}/mensajes`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id_grupo: activeGroupId, id_user: currentUser.id, texto: msgInput, tipo: 'normal' })
    }).then(() => { setMsgInput(''); fetchMessages(); });
  };

  const handleVote = (id_mensaje, voto) => {
    fetch(`${API_URL}/votar`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id_mensaje, id_user: currentUser.id, voto })
    }).then(() => fetchMessages());
  };

  const completarMision = async (reto) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return Alert.alert("Error", "Permiso necesario.");
    let result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.All, allowsEditing: true, quality: 0.5, videoMaxDuration: 30 });
    if (!result.canceled) {
      const formData = new FormData();
      formData.append('id_user', currentUser.id); formData.append('id_reto', reto.id); formData.append('id_grupo', activeGroupId);
      const asset = result.assets[0];
      const uri = asset.uri;
      const filename = uri.split('/').pop();
      const type = asset.type === 'video' ? 'video/mp4' : 'image/jpeg';
      formData.append('archivo', { uri, name: filename, type });
      fetch(`${API_URL}/completar-reto`, { method: 'POST', body: formData })
      .then(r => r.json())
      .then(() => { Alert.alert("¡Enviado!", "Archivo en revisión."); cargarTodo(); setScreen('CHAT'); })
      .catch(e => Alert.alert("Error", "Fallo al subir archivo."));
    }
  };

  const handleCreateGroup = () => {
    if (!newGroupName.trim()) return Alert.alert("Error", "Ponle un nombre.");
    fetch(`${API_URL}/crear-grupo`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre_grupo: newGroupName, creado_por_user_id: currentUser.id })
    }).then(r => r.json()).then(data => {
      if (data.success) { 
        Alert.alert("¡Victoria!", `Facción fundada.`); 
        setNewGroupName(''); 
        cargarTodo(); 
        setScreen('INICIO'); 
      }
    });
  };

  const handleJoinGroup = () => {
    if (!groupCode.trim()) return Alert.alert("Error", "Escribe el código.");
    fetch(`${API_URL}/unirse-grupo`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code_grupo: groupCode.trim().toUpperCase(), id_user: currentUser.id })
    }).then(r => r.json()).then(data => {
      if (data.success) { 
        Alert.alert("¡Unido!", data.message); 
        setGroupCode(''); 
        cargarTodo(); 
        setScreen('INICIO'); 
      }
      else Alert.alert("Error", data.message);
    });
  };

  const handleAuthAction = () => {
    if (authMode === 'LOGIN') {
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.pass === password);
      if (user) { 
        setCurrentUser(user); 
        cargarTodo();
        setScreen('INICIO'); 
      }
      else Alert.alert("Error", "Email o contraseña incorrectos.");
    } else {
      if (!name || !email || !password) return Alert.alert("Error", "Rellena todos los campos.");
      fetch(`${API_URL}/registro`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre: name, email, password })
      }).then(r => r.json()).then(data => {
        if (data.success) { Alert.alert("¡Soldado Reclutado!", "Ya puedes entrar."); setAuthMode('LOGIN'); }
        else Alert.alert("Error", data.message);
      });
    }
  };

  const myGroups = (userGroups[currentUser?.id] || []).map(gid => gruposBD.find(g => g.id === gid)).filter(Boolean);
  const hasGroups = myGroups.length > 0;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <Modal visible={!!viewingFile} transparent animationType="fade">
        <View style={styles.modalBg}>
          <TouchableOpacity style={styles.closeBtn} onPress={() => setViewingFile(null)}><Ionicons name="close-circle" size={40} color="#fff" /></TouchableOpacity>
          {viewingFile?.toLowerCase().endsWith('.mp4') || viewingFile?.toLowerCase().endsWith('.mov') ? (
            <Video style={styles.fullVideo} source={{ uri: `${UPLOADS_URL}/${viewingFile}` }} useNativeControls resizeMode={ResizeMode.CONTAIN} isLooping shouldPlay />
          ) : (
            <Image source={{ uri: `${UPLOADS_URL}/${viewingFile}` }} style={styles.fullImage} resizeMode="contain" />
          )}
        </View>
      </Modal>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : null} style={{flex: 1}}>
        {screen === 'AUTH' && (
          <View style={styles.authContainer}>
            <Ionicons name="ribbon" size={100} color="#ff3b30" />
            <Text style={styles.logoText}>WARQUEST</Text>
            <View style={styles.authTabs}>
              <TouchableOpacity onPress={() => setAuthMode('LOGIN')} style={[styles.authTab, authMode === 'LOGIN' && styles.authTabActive]}><Text style={styles.authTabText}>ENTRAR</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => setAuthMode('REGISTRO')} style={[styles.authTab, authMode === 'REGISTRO' && styles.authTabActive]}><Text style={styles.authTabText}>REGISTRO</Text></TouchableOpacity>
            </View>
            <View style={styles.formContainer}>
              {authMode === 'REGISTRO' && <TextInput style={styles.input} placeholder="Nombre de Guerrero" placeholderTextColor="#888" value={name} onChangeText={setName} />}
              <TextInput style={styles.input} placeholder="Email" placeholderTextColor="#888" value={email} onChangeText={setEmail} autoCapitalize="none" />
              <TextInput style={styles.input} placeholder="Contraseña" placeholderTextColor="#888" secureTextEntry value={password} onChangeText={setPassword} />
              <TouchableOpacity style={styles.authBtnHighlight} onPress={handleAuthAction}><Text style={styles.authBtnText}>{authMode === 'LOGIN' ? 'ENTRAR AL CUARTEL' : 'RECLUTARME'}</Text></TouchableOpacity>
            </View>
          </View>
        )}

        {screen === 'INICIO' && (
          <View style={styles.mainContainer}>
            <Text style={styles.welcomeText}>Hola, {currentUser?.nombre}</Text>
            {hasGroups ? (
              <>
                <View style={styles.groupTabs}>{myGroups.map(g => (<TouchableOpacity key={g.id} style={[styles.groupTab, activeGroupId === g.id && styles.groupTabActive]} onPress={() => setActiveGroupId(g.id)}><Text style={styles.groupTabText}>{g.nombre}</Text></TouchableOpacity>))}</View>
                <View style={styles.groupInfoCard}><Text style={styles.groupInfoLabel}>CÓDIGO DE INVITACIÓN</Text><Text style={styles.groupInfoValue}>{gruposBD.find(g => g.id === activeGroupId)?.codigo}</Text></View>
                <View style={styles.tableHeader}><Text style={styles.tableHeaderText}>Guerrero</Text><Text style={styles.tableHeaderText}>Puntos</Text></View>
                <ScrollView>{(rankings[activeGroupId] || []).map((p, i) => (<View key={i} style={styles.tableRow}><Text style={[styles.rowText, p.id === currentUser?.id && styles.highlightText]}>{i+1}º {p.nombre}</Text><Text style={[styles.rowText, p.id === currentUser?.id && styles.highlightText]}>{p.puntos} Pts</Text></View>))}</ScrollView>
              </>
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="shield-outline" size={100} color="#555" />
                <Text style={styles.emptyTitle}>SIN FACCIÓN</Text>
                <Text style={styles.emptyText}>Soldado, necesitas unirte a un batallón o fundar uno propio para empezar la guerra.</Text>
                <TouchableOpacity style={styles.authBtnHighlight} onPress={() => setScreen('ADD_GROUP')}><Text style={styles.authBtnText}>IR A FACCIONES</Text></TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {screen === 'CHAT' && (
          <View style={styles.mainContainer}>
            <Text style={styles.screenTitleText}>Cuartel Chat</Text>
            {hasGroups ? (
              <>
                <ScrollView ref={scrollViewRef} onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })} style={{flex:1}}>
                  {messages.map((m, i) => (
                    <View key={i} style={[styles.msgBubble, m.id_user === currentUser?.id ? styles.msgOwn : styles.msgOther, m.tipo === 'prueba_reto' && styles.msgSpecial]}>
                      <Text style={styles.msgName}>{m.nombre}</Text>
                      <Text style={styles.msgText}>{m.texto}</Text>
                      {m.tipo === 'prueba_reto' && m.url_archivo && (
                        <View style={styles.proofContainer}>
                          <TouchableOpacity onPress={() => setViewingFile(m.url_archivo)} style={styles.viewFileBtn}><Ionicons name={m.url_archivo.toLowerCase().endsWith('.mp4') || m.url_archivo.toLowerCase().endsWith('.mov') ? "videocam" : "image"} size={24} color="#FFD700" /><Text style={{color:'#FFD700', fontWeight:'bold'}}> VER PRUEBA</Text></TouchableOpacity>
                          <View style={styles.voteRow}>
                            <TouchableOpacity onPress={() => handleVote(m.id_mensaje, 1)} style={styles.voteBtn}><Ionicons name="thumbs-up" size={18} color="#00ff00" /><Text style={{color:'#00ff00'}}> {m.votos_si || 0}</Text></TouchableOpacity>
                            <TouchableOpacity onPress={() => handleVote(m.id_mensaje, 0)} style={styles.voteBtn}><Ionicons name="thumbs-down" size={18} color="#ff3b30" /><Text style={{color:'#ff3b30'}}> {m.votos_no || 0}</Text></TouchableOpacity>
                          </View>
                        </View>
                      )}
                    </View>
                  ))}
                </ScrollView>
                <View style={styles.chatInputContainer}>
                  <TextInput style={styles.chatInput} placeholder="Mensaje..." placeholderTextColor="#888" value={msgInput} onChangeText={setMsgInput} />
                  <TouchableOpacity style={styles.sendBtn} onPress={handleSendMessage}><Ionicons name="send" size={20} color="#fff" /></TouchableOpacity>
                </View>
              </>
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="chatbubbles-outline" size={80} color="#555" />
                <Text style={styles.emptyTitle}>CANAL CERRADO</Text>
                <Text style={styles.emptyText}>Debes pertenecer a una facción para acceder a las comunicaciones de radio.</Text>
                <TouchableOpacity style={styles.authBtnHighlight} onPress={() => setScreen('ADD_GROUP')}><Text style={styles.authBtnText}>IR A FACCIONES</Text></TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {screen === 'RETOS' && (
          <View style={styles.mainContainer}>
            <Text style={styles.screenTitleText}>Retos Diarios</Text>
            {hasGroups ? (
              <ScrollView contentContainerStyle={styles.retosGrid}>{randomRetos.map(r => (<TouchableOpacity key={r.id} style={styles.retoCard} onPress={() => completarMision(r)}><Text style={styles.retoNivel}>{r.nivel.toUpperCase()}</Text><Text style={styles.retoText}>{r.texto}</Text><Text style={styles.retoPuntos}>+{r.puntos} Pts</Text></TouchableOpacity>))}</ScrollView>
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="lock-closed" size={80} color="#ff3b30" />
                <Text style={styles.emptyTitle}>MISIONES BLOQUEADAS</Text>
                <Text style={styles.emptyText}>No podemos asignarte objetivos sin un grupo de operaciones.</Text>
                <TouchableOpacity style={styles.authBtnHighlight} onPress={() => setScreen('ADD_GROUP')}><Text style={styles.authBtnText}>IR A FACCIONES</Text></TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {screen === 'ADD_GROUP' && (
          <View style={styles.mainContainer}>
            <Text style={styles.screenTitleText}>Facciones</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.sectionTitle}>MIS FACCIONES ACTIVAS</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap: 15, paddingRight: 20}}>
                {myGroups.map(g => (
                  <TouchableOpacity key={g.id} style={[styles.groupLargeCard, activeGroupId === g.id && styles.groupLargeCardActive]} onPress={() => setActiveGroupId(g.id)}>
                    <Ionicons name="shield" size={40} color={activeGroupId === g.id ? "#fff" : "#ff3b30"} />
                    <Text style={[styles.groupLargeTitle, activeGroupId === g.id && {color:'#fff'}]}>{g.nombre}</Text>
                    <Text style={styles.groupLargeCode}>{g.codigo}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <View style={styles.divider} />
              <Text style={styles.sectionTitle}>UNIRSE A ESCUADRA</Text>
              <TextInput style={styles.input} placeholder="CÓDIGO SECRETO" placeholderTextColor="#888" value={groupCode} onChangeText={setGroupCode} autoCapitalize="characters" />
              <TouchableOpacity style={styles.authBtnHighlight} onPress={handleJoinGroup}><Text style={styles.authBtnText}>UNIRSE AL BATALLÓN</Text></TouchableOpacity>
              <Text style={[styles.sectionTitle, {marginTop: 20}]}>FUNDAR NUEVA FACCIÓN</Text>
              <TextInput style={styles.input} placeholder="Nombre de la Facción" placeholderTextColor="#888" value={newGroupName} onChangeText={setNewGroupName} />
              <TouchableOpacity style={[styles.authBtnHighlight, {backgroundColor: '#2d9e6d'}]} onPress={handleCreateGroup}><Text style={styles.authBtnText}>FUNDAR GRUPO</Text></TouchableOpacity>
            </ScrollView>
          </View>
        )}

        {screen === 'PERFIL' && (
          <View style={styles.mainContainer}>
            <View style={styles.profileHeader}>
              <View style={styles.avatarCircle}><Ionicons name="person" size={70} color="#1b2d4f" /></View>
              <Text style={styles.profileName}>{currentUser?.nombre}</Text>
              <Text style={styles.profilePuntos}>{currentUser?.puntos} Puntos Acumulados</Text>
              <View style={styles.divider} />
              <TouchableOpacity style={styles.logoutBtn} onPress={() => { setScreen('AUTH'); setCurrentUser(null); }}><Ionicons name="log-out" size={30} color="#fff" /><Text style={styles.logoutBtnText}>ABANDONAR CUARTEL</Text></TouchableOpacity>
            </View>
          </View>
        )}

        {screen !== 'AUTH' && (
          <View style={styles.navBar}>
            <TouchableOpacity onPress={() => setScreen('INICIO')} style={styles.navItem}><Ionicons name="home" size={26} color={screen === 'INICIO' ? '#fff' : '#888'} /><Text style={styles.navText}>Inicio</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => setScreen('RETOS')} style={styles.navItem}><Ionicons name="target" size={26} color={screen === 'RETOS' ? '#fff' : '#888'} /><Text style={styles.navText}>Retos</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => setScreen('CHAT')} style={styles.navItem}><Ionicons name="chatbubbles" size={26} color={screen === 'CHAT' ? '#fff' : '#888'} /><Text style={styles.navText}>Chat</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => setScreen('ADD_GROUP')} style={styles.navItem}><Ionicons name="people" size={26} color={screen === 'ADD_GROUP' ? '#fff' : '#888'} /><Text style={styles.navText}>Grupos</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => setScreen('PERFIL')} style={styles.navItem}><Ionicons name="person" size={26} color={screen === 'PERFIL' ? '#fff' : '#888'} /><Text style={styles.navText}>Perfil</Text></TouchableOpacity>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1b2d4f' },
  authContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  logoText: { fontSize: 44, fontWeight: 'bold', color: '#fff', marginBottom: 20 },
  authTabs: { flexDirection: 'row', width: '100%', marginBottom: 30, justifyContent: 'center' },
  authTab: { paddingBottom: 10, marginHorizontal: 20, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  authTabActive: { borderBottomColor: '#ff3b30' },
  authTabText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  formContainer: { width: '100%', alignItems: 'center' },
  input: { backgroundColor: 'rgba(255,255,255,0.1)', width: '100%', padding: 18, borderRadius: 15, color: '#fff', marginBottom: 15 },
  authBtnHighlight: { backgroundColor: '#ff3b30', width: '100%', padding: 18, borderRadius: 15, alignItems: 'center' },
  authBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
  mainContainer: { flex: 1, padding: 20, paddingTop: 50, paddingBottom: 100 },
  welcomeText: { fontSize: 36, fontWeight: 'bold', color: '#fff', marginBottom: 10, textAlign: 'center' },
  screenTitleText: { fontSize: 28, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginBottom: 20 },
  groupTabs: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 15 },
  groupTab: { padding: 8, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  groupTabActive: { borderBottomColor: '#ff3b30' },
  groupTabText: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
  groupInfoCard: { backgroundColor: 'rgba(255,255,255,0.05)', padding: 15, borderRadius: 15, alignItems: 'center', marginBottom: 20, borderWidth: 1, borderColor: '#333' },
  groupInfoLabel: { color: '#888', fontSize: 10, fontWeight: 'bold', letterSpacing: 1 },
  groupInfoValue: { color: '#00ff00', fontSize: 24, fontWeight: 'bold', marginTop: 5 },
  groupLargeCard: { width: 140, height: 160, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 20, padding: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#253755' },
  groupLargeCardActive: { backgroundColor: '#ff3b30', borderColor: '#ff3b30' },
  groupLargeTitle: { color: '#ff3b30', fontWeight: 'bold', fontSize: 16, marginTop: 10, textAlign: 'center' },
  groupLargeCode: { color: '#888', fontSize: 12, marginTop: 5 },
  tableHeader: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#ff3b30', padding: 10, borderRadius: 10, marginBottom: 5 },
  tableHeaderText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  tableRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, borderBottomWidth: 1, borderBottomColor: '#253755' },
  rowText: { color: '#fff', fontSize: 18 },
  highlightText: { color: '#00ff00', fontWeight: 'bold' },
  retosGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  retoCard: { width: '48%', backgroundColor: '#ff3b30', borderRadius: 20, padding: 15, marginBottom: 15, height: 160, justifyContent: 'center' },
  retoNivel: { color: '#fff', fontWeight: 'bold', fontSize: 8, textAlign: 'center', position: 'absolute', top: 10, width: '100%' },
  retoText: { color: '#fff', textAlign: 'center', fontSize: 13, fontWeight: 'bold' },
  retoPuntos: { color: '#FFD700', fontWeight: 'bold', marginTop: 10, textAlign: 'center' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  emptyTitle: { color: '#fff', fontSize: 24, fontWeight: 'bold', marginTop: 20, textAlign: 'center' },
  emptyText: { color: '#888', textAlign: 'center', marginTop: 10, marginBottom: 30, fontSize: 16 },
  profileHeader: { alignItems: 'center', width: '100%' },
  avatarCircle: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', marginBottom: 15, borderWidth: 4, borderColor: '#ff3b30' },
  profileName: { fontSize: 32, fontWeight: 'bold', color: '#fff' },
  profilePuntos: { fontSize: 16, color: '#ff3b30', marginBottom: 20 },
  divider: { height: 1, width: '100%', backgroundColor: '#333', marginVertical: 20 },
  sectionTitle: { color: '#888', fontSize: 12, fontWeight: 'bold', alignSelf: 'flex-start', marginBottom: 15 },
  logoutBtn: { backgroundColor: '#ff3b30', flexDirection: 'row', alignItems: 'center', padding: 15, borderRadius: 25, marginTop: 10, width: '100%', justifyContent: 'center' },
  logoutBtnText: { color: '#fff', fontWeight: 'bold', marginLeft: 10 },
  navBar: { flexDirection: 'row', backgroundColor: '#013134', height: 90, paddingBottom: 20, justifyContent: 'space-around', alignItems: 'center', position: 'absolute', bottom: 0, width: '100%'},
  navItem: { alignItems: 'center' },
  navText: { color: '#888', fontSize: 10, marginTop: 4 },
  msgBubble: { padding: 12, borderRadius: 15, marginBottom: 8, maxWidth: '85%' },
  msgOwn: { backgroundColor: '#253755', alignSelf: 'flex-end' },
  msgOther: { backgroundColor: '#334466', alignSelf: 'flex-start' },
  msgSpecial: { borderLeftWidth: 4, borderLeftColor: '#FFD700' },
  msgName: { color: '#ff3b30', fontWeight: 'bold', fontSize: 10, marginBottom: 2 },
  msgText: { color: '#fff', fontSize: 15 },
  proofContainer: { marginTop: 10, backgroundColor: 'rgba(0,0,0,0.4)', padding: 15, borderRadius: 12 },
  viewFileBtn: { flexDirection: 'row', alignItems: 'center', marginBottom: 15, alignSelf: 'center' },
  voteRow: { flexDirection: 'row', justifyContent: 'space-around', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)', paddingTop: 15 },
  voteBtn: { flexDirection: 'row', alignItems: 'center' },
  chatInputContainer: { flexDirection: 'row', padding: 10, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 15, alignItems: 'center', marginTop: 10 },
  chatInput: { flex: 1, color: '#fff', paddingHorizontal: 12, height: 45 },
  sendBtn: { backgroundColor: '#ff3b30', padding: 10, borderRadius: 12, marginLeft: 8 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.98)', justifyContent: 'center', alignItems: 'center' },
  fullImage: { width: width * 0.98, height: height * 0.85 },
  fullVideo: { width: width * 0.98, height: height * 0.8 },
  closeBtn: { position: 'absolute', top: 50, right: 25, zIndex: 10 }
});
