import { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, TextInput, Alert, ScrollView } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from 'expo-audio';

const demoAudio = require('../../assets/creators-pay-demo.wav');
type Track = { title: string; uri: string; source: 'local' | 'online' | 'demo' };
const demoTrack:Track={title:'Creators Pay — Démo instrumentale',uri:'',source:'demo'};

export function AudioPlayer() {
  const [playlist,setPlaylist] = useState<Track[]>([demoTrack]);
  const [activeIndex,setActiveIndex] = useState(0);
  const [url,setUrl] = useState('');
  const activeTrack=playlist[activeIndex]||demoTrack;
  const player = useAudioPlayer(demoAudio);
  useEffect(()=>{ void setAudioModeAsync({playsInSilentMode:true,shouldPlayInBackground:true,interruptionMode:'doNotMix'}); },[]);
  const status = useAudioPlayerStatus(player);
  const duration = Math.max(1,status.duration || 1);
  const progress = Math.min(1,(status.currentTime || 0)/duration);
  const time = (s:number) => `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;

  const playTrack=(track:Track,index:number)=>{
    setActiveIndex(index);
    if(track.source==='demo')player.replace(demoAudio);
    else player.replace({uri:track.uri});
    player.play();
  };
  const pickAudio = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({type:['audio/*'],copyToCacheDirectory:true,multiple:true});
      if (result.canceled || !result.assets?.length) return;
      const added=result.assets.map(asset=>({title:asset.name||'Audio local',uri:asset.uri,source:'local' as const}));
      setPlaylist(current=>[...current,...added]);
      const nextIndex=playlist.length;
      playTrack(added[0],nextIndex);
    } catch (error:any) { Alert.alert('Fichier audio impossible',error?.message || 'Sélectionne un fichier audio compatible.'); }
  };
  const loadOnline = () => {
    const value=url.trim();
    if (!/^https?:\/\//i.test(value)) {
      Alert.alert('URL audio invalide','Entre une URL publique HTTP ou HTTPS pointant directement vers un fichier audio.'); return;
    }
    const track:Track={title:value.split('/').pop()?.split('?')[0]||'Musique en ligne',uri:value,source:'online'};
    const nextIndex=playlist.length;
    setPlaylist(current=>[...current,track]);
    setUrl('');
    playTrack(track,nextIndex);
  };
  const move=(step:number)=>{
    if(!playlist.length)return;
    const index=(activeIndex+step+playlist.length)%playlist.length;
    playTrack(playlist[index],index);
  };
  return <View style={styles.card}>
    <View style={styles.art}><Text style={styles.note}>♫</Text></View>
    <Text style={styles.track} numberOfLines={2}>{activeTrack.title}</Text><Text style={styles.artist}>{activeTrack.source==='local'?'Fichier de ton appareil':activeTrack.source==='online'?'Source audio en ligne':'Creators Pay Studio'}</Text>
    <View style={styles.trackBar}><View style={[styles.progress,{width:`${progress*100}%`}]}/></View>
    <View style={styles.times}><Text style={styles.muted}>{time(status.currentTime || 0)}</Text><Text style={styles.muted}>{time(status.duration || 0)}</Text></View>
    <View style={styles.controls}>
      <Pressable onPress={()=>move(-1)} style={styles.secondary}><Text style={styles.controlText}>|◀</Text></Pressable>
      <Pressable onPress={()=>{if(status.playing) player.pause(); else {player.setActiveForLockScreen(true,{title:activeTrack.title,artist:'Creators Pay',albumTitle:'Creators Pay'});player.play();}}} style={styles.play}><Text style={styles.playText}>{status.playing?'Ⅱ':'▶'}</Text></Pressable>
      <Pressable onPress={()=>move(1)} style={styles.secondary}><Text style={styles.controlText}>▶|</Text></Pressable>
    </View>
    <Text style={styles.hint}>Ajoute plusieurs morceaux depuis ton téléphone ou des liens audio directs.</Text>
    <Pressable style={styles.loadButton} onPress={pickAudio}><Text style={styles.loadText}>＋ Ajouter des fichiers audio</Text></Pressable>
    <TextInput value={url} onChangeText={setUrl} placeholder="Lien direct MP3 / WAV / M4A" placeholderTextColor="#8795aa" autoCapitalize="none" autoCorrect={false} style={styles.input}/>
    <Pressable style={styles.loadButton} onPress={loadOnline}><Text style={styles.loadText}>Ajouter et lire le lien audio</Text></Pressable>
    <Text style={styles.playlistTitle}>Ma playlist · {playlist.length} piste{playlist.length>1?'s':''}</Text>
    <ScrollView style={{maxHeight:180}} nestedScrollEnabled>
      {playlist.map((track,index)=><Pressable key={`${track.uri}-${index}`} onPress={()=>playTrack(track,index)} style={[styles.playlistRow,index===activeIndex&&styles.playlistActive]}><Text style={[styles.playlistNumber,index===activeIndex&&{color:'#C9F36A'}]}>{index===activeIndex?'♫':String(index+1).padStart(2,'0')}</Text><View style={{flex:1}}><Text numberOfLines={1} style={styles.playlistTrack}>{track.title}</Text><Text style={styles.playlistSource}>{track.source==='local'?'Appareil':track.source==='online'?'En ligne':'Démo'}</Text></View><Text style={{color:index===activeIndex?'#C9F36A':'#A49DAF'}}>▶</Text></Pressable>)}
    </ScrollView>
  </View>;
}
const styles=StyleSheet.create({card:{backgroundColor:'#211E2C',borderColor:'#393444',borderWidth:1,borderRadius:24,padding:18,marginTop:18},art:{height:150,borderRadius:18,alignItems:'center',justifyContent:'center',backgroundColor:'#302A3F'},note:{fontSize:76,color:'#C9F36A'},track:{fontSize:17,fontWeight:'800',color:'#F7F5FA',marginTop:18},artist:{color:'#A49DAF',marginTop:4},trackBar:{height:5,backgroundColor:'#393444',borderRadius:9,marginTop:20,overflow:'hidden'},progress:{height:5,backgroundColor:'#C9F36A'},times:{flexDirection:'row',justifyContent:'space-between',marginTop:7},muted:{color:'#A49DAF',fontSize:11},controls:{flexDirection:'row',justifyContent:'center',alignItems:'center',gap:25,marginTop:18},secondary:{width:45,height:45,borderRadius:23,backgroundColor:'#292536',alignItems:'center',justifyContent:'center'},controlText:{color:'#F7F5FA',fontSize:14,fontWeight:'800'},play:{width:58,height:58,borderRadius:29,backgroundColor:'#C9F36A',alignItems:'center',justifyContent:'center'},playText:{color:'#202516',fontSize:23,fontWeight:'900'},hint:{color:'#A49DAF',fontSize:11,textAlign:'center',marginTop:14},input:{marginTop:12,backgroundColor:'#171522',borderColor:'#393444',borderWidth:1,borderRadius:12,padding:12,color:'#F7F5FA',fontSize:12},loadButton:{marginTop:10,backgroundColor:'#292536',padding:13,borderRadius:12,alignItems:'center'},loadText:{color:'#F7F5FA',fontWeight:'800',fontSize:12},playlistTitle:{color:'#F7F5FA',fontSize:14,fontWeight:'900',marginTop:20,marginBottom:8},playlistRow:{flexDirection:'row',alignItems:'center',gap:10,padding:10,borderRadius:12,marginTop:5,backgroundColor:'#171522'},playlistActive:{backgroundColor:'#343044',borderWidth:1,borderColor:'#C9F36A'},playlistNumber:{width:24,color:'#A49DAF',fontSize:10,fontWeight:'900'},playlistTrack:{color:'#F7F5FA',fontSize:11,fontWeight:'700'},playlistSource:{color:'#A49DAF',fontSize:9,marginTop:3}});
