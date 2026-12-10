import React, {useEffect, useMemo, useState} from "react";
import {SafeAreaView, ScrollView, View, Text, Pressable, TextInput, Switch, StyleSheet, StatusBar} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Tab = "Today" | "Training" | "Fuel" | "Recovery" | "Progress";
type Log = {date:string; points:string; minutes:string; assists:string; rebounds:string; turnovers:string; fgMade:string; fgAtt:string; threeMade:string; threeAtt:string; ftMade:string; ftAtt:string; note:string};
const KEY = "baller-life-v1";
const habits = ["Eat regular meals", "Drink water throughout the day", "Complete planned basketball work", "Mobility or recovery", "Prepare for tomorrow"];
const initialLog:Log = {date:new Date().toISOString().slice(0,10),points:"",minutes:"",assists:"",rebounds:"",turnovers:"",fgMade:"",fgAtt:"",threeMade:"",threeAtt:"",ftMade:"",ftAtt:"",note:""};

export default function App() {
  const [tab,setTab] = useState<Tab>("Today");
  const [readiness,setReadiness] = useState("Ready");
  const [focus,setFocus] = useState("Ball handling");
  const [checked,setChecked] = useState<string[]>([]);
  const [sleep,setSleep] = useState("8–10 hours");
  const [water,setWater] = useState("Regularly");
  const [mealNote,setMealNote] = useState("");
  const [journal,setJournal] = useState("");
  const [logs,setLogs] = useState<Log[]>([]);
  const [draft,setDraft] = useState<Log>(initialLog);
  const [loaded,setLoaded] = useState(false);

  useEffect(()=>{(async()=>{try{const raw=await AsyncStorage.getItem(KEY); if(raw){const d=JSON.parse(raw); setLogs(d.logs||[]); setChecked(d.checked||[]); setReadiness(d.readiness||"Ready"); setFocus(d.focus||"Ball handling"); setSleep(d.sleep||"8–10 hours"); setWater(d.water||"Regularly"); setMealNote(d.mealNote||""); setJournal(d.journal||"");}}catch(e){} finally{setLoaded(true);}})();},[]);
  useEffect(()=>{if(!loaded)return; AsyncStorage.setItem(KEY,JSON.stringify({logs,checked,readiness,focus,sleep,water,mealNote,journal})).catch(()=>{});},[loaded,logs,checked,readiness,focus,sleep,water,mealNote,journal]);

  const latest = logs[0];
  const avgPoints = useMemo(()=>logs.length ? (logs.reduce((s,l)=>s+(Number(l.points)||0),0)/logs.length).toFixed(1) : "—",[logs]);
  const pct = (m:string,a:string) => Number(a)>0 ? `${Math.round(Number(m)/Number(a)*100)}%` : "—";
  const saveLog = () => { if(!draft.date) return; setLogs(old=>[{...draft},...old.filter(x=>x.date!==draft.date)]); setDraft(initialLog); };
  const field = (label:string,key:keyof Log) => <View style={s.field} key={key}><Text style={s.label}>{label}</Text><TextInput value={draft[key]} onChangeText={v=>setDraft(p=>({...p,[key]:v}))} keyboardType={key==="date"||key==="note"?"default":"numeric"} placeholder="—" placeholderTextColor="#657080" style={s.input}/></View>;
  const Card = ({children}:any)=><View style={s.card}>{children}</View>;
  const Heading = ({children}:any)=><Text style={s.heading}>{children}</Text>;
  const Action = ({label,onPress,active=false}:any)=><Pressable onPress={onPress} style={[s.action,active&&s.actionActive]}><Text style={[s.actionText,active&&s.actionTextActive]}>{label}</Text></Pressable>;

  return <SafeAreaView style={s.safe}><StatusBar barStyle="light-content" backgroundColor="#090B10"/>
    <View style={s.header}><View><Text style={s.brand}>BALLER LIFE</Text><Text style={s.sub}>YOUR PERSONAL ATHLETE OS</Text></View><View style={s.mark}><Text style={s.markText}>BL</Text></View></View>
    <ScrollView contentContainerStyle={s.content}>
      {tab==="Today" && <>
        <Text style={s.eyebrow}>ATHLETE COMMAND CENTER</Text><Text style={s.hero}>Every day{'\n'}counts.</Text>
        <View style={s.row}><Card><Text style={s.metric}>{avgPoints}</Text><Text style={s.label}>AVG POINTS · LOGGED</Text></Card><Card><Text style={s.metric}>{logs.length}</Text><Text style={s.label}>GAMES TRACKED</Text></Card></View>
        <Card><Heading>Readiness check</Heading><Text style={s.muted}>Choose how you feel today. This changes the training guidance.</Text><View style={s.wrap}>{["Ready","Tired","Pain / sick"].map(x=><Action key={x} label={x} active={readiness===x} onPress={()=>setReadiness(x)}/>)}</View><Text style={readiness==="Ready"?s.good:readiness==="Tired"?s.warn:s.danger}>{readiness==="Ready"?"Normal plan: follow your schedule and avoid unnecessary extra workload.":readiness==="Tired"?"Reduced plan: prioritize rest and lighter movement.":"Rest from extra training. Tell a parent or coach about pain or illness."}</Text></Card>
        <Card><Heading>Today's basketball priority</Heading><View style={s.wrap}>{["Ball handling","Shooting","Finishing","Playmaking","Defense","Recovery"].map(x=><Action key={x} label={x} active={focus===x} onPress={()=>setFocus(x)}/>)}</View></Card>
        <Card><Heading>Daily habits</Heading>{habits.map(h=><Pressable key={h} style={s.checkRow} onPress={()=>setChecked(old=>old.includes(h)?old.filter(x=>x!==h):[...old,h])}><Text style={s.check}>{checked.includes(h)?"✓":"○"}</Text><Text style={s.body}>{h}</Text></Pressable>)}<Text style={s.muted}>{checked.length}/{habits.length} completed</Text></Card>
        <Card><Heading>Daily journal</Heading><TextInput multiline value={journal} onChangeText={setJournal} placeholder="What went well? What will you improve tomorrow?" placeholderTextColor="#657080" style={[s.input,s.textarea]}/></Card>
      </>}
      {tab==="Training" && <>
        <Text style={s.eyebrow}>DEVELOPMENT ENGINE</Text><Text style={s.hero}>Train with{'\n'}purpose.</Text>
        <Card><Heading>Basketball development</Heading>{["Ball handling under pressure","Shooting mechanics and consistency","Finishing and footwork","Passing and decision-making","On-ball defense"].map((x,i)=><View style={s.listRow} key={x}><Text style={s.number}>0{i+1}</Text><Text style={s.body}>{x}</Text></View>)}</Card>
        <Card><Heading>Today's session guidance</Heading>{readiness==="Pain / sick"?<Text style={s.danger}>Rest. Do not train through pain or illness; involve a parent and coach.</Text>:readiness==="Tired"?<Text style={s.warn}>Choose recovery or a short low-intensity technical session only if you feel well.</Text>:<Text style={s.body}>Focus: {focus}. Fit individual work around team practices and games. With a heavy team schedule, rest may be the best development choice.</Text>}</Card>
        <Card><Heading>Training principles</Heading><Text style={s.body}>• Quality before quantity{'\n'}• Warm up before activity{'\n'}• Stop if pain appears{'\n'}• Strength work should be supervised and age-appropriate{'\n'}• Never double a missed workout</Text></Card>
      </>}
      {tab==="Fuel" && <>
        <Text style={s.eyebrow}>FUEL YOUR GAME</Text><Text style={s.hero}>Eat to{'\n'}perform.</Text>
        <Card><Heading>Meal notes</Heading><Text style={s.muted}>Record what you ate or what you still need today.</Text><TextInput multiline value={mealNote} onChangeText={setMealNote} placeholder="Breakfast, lunch, pre-practice snack, dinner..." placeholderTextColor="#657080" style={[s.input,s.textarea]}/></Card>
        <Card><Heading>Simple meal ideas</Heading><Text style={s.body}>Breakfast: eggs and toast, or yogurt with cereal and fruit.{'\n\n'}Lunch: chicken, meat, tuna or legumes with rice, pasta or bread.{'\n\n'}Before practice: sandwich, banana or yogurt.{'\n\n'}After practice: a satisfying dinner with carbohydrates and protein.</Text></Card>
        <Card><Heading>Hydration</Heading><View style={s.wrap}>{["Regularly","Need to drink more","Not sure"].map(x=><Action key={x} label={x} active={water===x} onPress={()=>setWater(x)}/>)}</View><Text style={s.muted}>Aim for regular fluids across the day, especially around activity.</Text></Card>
      </>}
      {tab==="Recovery" && <>
        <Text style={s.eyebrow}>RECOVERY CENTER</Text><Text style={s.hero}>Build. Rest.{'\n'}Repeat.</Text>
        <Card><Heading>Sleep</Heading><View style={s.wrap}>{["Less than 7 hours","7–8 hours","8–10 hours","More than 10 hours"].map(x=><Action key={x} label={x} active={sleep===x} onPress={()=>setSleep(x)}/>)}</View><Text style={s.muted}>Teen athletes generally need 8–10 hours of sleep each night.</Text></Card>
        <Card><Heading>Recovery routine</Heading><Text style={s.body}>• Gentle mobility within a comfortable range{'\n'}• Regular meals and hydration{'\n'}• Quiet time after evening practice{'\n'}• Rest days when training load is high{'\n'}• Tell a parent or coach about persistent pain or unusual fatigue</Text></Card>
      </>}
      {tab==="Progress" && <>
        <Text style={s.eyebrow}>PERFORMANCE & HISTORY</Text><Text style={s.hero}>See your{'\n'}progress.</Text>
        <View style={s.row}><Card><Text style={s.metric}>{logs.length}</Text><Text style={s.label}>GAMES</Text></Card><Card><Text style={s.metric}>{avgPoints}</Text><Text style={s.label}>AVG PPG</Text></Card></View>
        <Card><Heading>Log a game</Heading>{field("Date (YYYY-MM-DD)","date")}<View style={s.grid}>{field("Points","points")}{field("Minutes","minutes")}{field("Assists","assists")}{field("Rebounds","rebounds")}{field("Turnovers","turnovers")}{field("FG made","fgMade")}{field("FG attempts","fgAtt")}{field("3PT made","threeMade")}{field("3PT attempts","threeAtt")}{field("FT made","ftMade")}{field("FT attempts","ftAtt")}</View><Text style={s.label}>NOTES</Text><TextInput value={draft.note} onChangeText={v=>setDraft(p=>({...p,note:v}))} placeholder="Confidence, decisions, key moments..." placeholderTextColor="#657080" style={s.input}/><Pressable onPress={saveLog} style={s.primary}><Text style={s.primaryText}>SAVE GAME</Text></Pressable></Card>
        <Card><Heading>Recent games</Heading>{logs.length===0?<Text style={s.muted}>No games logged yet. Add your first game above.</Text>:logs.slice(0,8).map(l=><View key={l.date} style={s.listRow}><View style={{flex:1}}><Text style={s.body}>{l.date}</Text><Text style={s.muted}>{l.assists||"—"} AST · {l.rebounds||"—"} REB · {l.turnovers||"—"} TO</Text></View><Text style={s.metricSmall}>{l.points||"—"} PTS</Text></View>)}</Card>
        <Card><Heading>Shooting trends · latest saved game</Heading><Text style={s.body}>FG: {latest?pct(latest.fgMade,latest.fgAtt):"—"}   ·   3PT: {latest?pct(latest.threeMade,latest.threeAtt):"—"}   ·   FT: {latest?pct(latest.ftMade,latest.ftAtt):"—"}</Text><Text style={s.muted}>Percentages are calculated only when attempts are entered.</Text></Card>
      </>}
    </ScrollView>
    <View style={s.nav}>{(["Today","Training","Fuel","Recovery","Progress"] as Tab[]).map(t=><Pressable key={t} onPress={()=>setTab(t)} style={s.navItem}><Text style={[s.navText,tab===t&&s.navActive]}>{t}</Text><View style={[s.dot,tab===t&&s.dotActive]}/></Pressable>)}</View>
  </SafeAreaView>;
}

const s=StyleSheet.create({
 safe:{flex:1,backgroundColor:"#090B10"},header:{paddingHorizontal:20,paddingTop:10,paddingBottom:14,flexDirection:"row",justifyContent:"space-between",alignItems:"center",borderBottomWidth:1,borderColor:"#202632"},
 brand:{color:"#F4F6FA",fontSize:20,fontWeight:"900",letterSpacing:2},sub:{color:"#8B96A8",fontSize:9,letterSpacing:1.5,marginTop:3},mark:{width:42,height:42,borderRadius:14,backgroundColor:"#D97732",alignItems:"center",justifyContent:"center"},markText:{color:"#090B10",fontWeight:"900",fontSize:15},
 content:{padding:18,paddingBottom:34,gap:14},eyebrow:{color:"#D97732",fontWeight:"800",letterSpacing:2,fontSize:10,marginTop:8},hero:{fontSize:38,lineHeight:42,color:"#F4F6FA",fontWeight:"900",marginBottom:4},
 card:{backgroundColor:"#131923",borderColor:"#26303D",borderWidth:1,borderRadius:18,padding:15,marginBottom:10,flex:1},row:{flexDirection:"row",gap:10},metric:{color:"#F4F6FA",fontSize:30,fontWeight:"900"},metricSmall:{color:"#F4F6FA",fontWeight:"900",fontSize:18},label:{color:"#8B96A8",fontSize:10,letterSpacing:1,fontWeight:"700",marginBottom:6},heading:{color:"#F4F6FA",fontSize:17,fontWeight:"800",marginBottom:10},muted:{color:"#9AA5B5",fontSize:12,lineHeight:18,marginTop:6},body:{color:"#E7EBF1",fontSize:14,lineHeight:22},wrap:{flexDirection:"row",flexWrap:"wrap",gap:7,marginVertical:8},
 action:{borderRadius:12,borderWidth:1,borderColor:"#354151",paddingVertical:9,paddingHorizontal:12,backgroundColor:"#0D121A"},actionActive:{backgroundColor:"#D97732",borderColor:"#D97732"},actionText:{color:"#C3CBD6",fontSize:12,fontWeight:"700"},actionTextActive:{color:"#101319"},
 good:{color:"#72D6A0",fontSize:13,lineHeight:19,marginTop:8},warn:{color:"#F4C46A",fontSize:13,lineHeight:19,marginTop:8},danger:{color:"#FF8B8B",fontSize:13,lineHeight:19,marginTop:8},
 checkRow:{flexDirection:"row",alignItems:"center",paddingVertical:9,borderBottomWidth:1,borderColor:"#252E3A"},check:{color:"#D97732",fontSize:19,width:30},textarea:{minHeight:88,textAlignVertical:"top"},input:{backgroundColor:"#0C1119",borderColor:"#303B4B",borderWidth:1,borderRadius:10,padding:11,color:"#F4F6FA",marginTop:5,minWidth:0},field:{width:"48%",marginBottom:10},grid:{flexDirection:"row",flexWrap:"wrap",justifyContent:"space-between"},listRow:{flexDirection:"row",alignItems:"center",paddingVertical:10,borderBottomWidth:1,borderColor:"#252E3A"},number:{color:"#D97732",fontWeight:"900",width:36},primary:{backgroundColor:"#D97732",padding:14,borderRadius:12,alignItems:"center",marginTop:12},primaryText:{color:"#11151B",fontWeight:"900",letterSpacing:1},
 nav:{flexDirection:"row",backgroundColor:"#111720",borderTopWidth:1,borderColor:"#26303D",paddingTop:10,paddingBottom:8},navItem:{flex:1,alignItems:"center",gap:5},navText:{color:"#778397",fontSize:10,fontWeight:"700"},navActive:{color:"#F4F6FA"},dot:{width:4,height:4,borderRadius:2,backgroundColor:"transparent"},dotActive:{backgroundColor:"#D97732"}
});
