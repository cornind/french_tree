export type Card={w:string,zh:string,en:string,pos:string,ipa:string,fr:string,cn:string,eng:string,note?:string,tip?:string}
export type Branch={w:string,x:number,y:number,parent:string,c:number,rel:string}
export type Tree={id:string,title:string,nodes:Branch[]}
export type Forest={active:string,trees:Tree[],learned:string[],stars:string[],edits:Record<string,Card>}
export const key=(w:string)=>w.toLocaleLowerCase('fr').trim().replaceAll('’',"'")
export const norm=(w:string)=>key(w).normalize('NFD').replace(/[\u0300-\u036f]/g,'')
export const lex=new Map<string,Card>()
const raw=`café|咖啡；咖啡馆|coffee · café|n.m.|ka.fe|On prend un café en terrasse ?|我们去露台喝杯咖啡好吗？|Shall we have a coffee on the terrace?|un café 可以指一杯咖啡，也可以指一家咖啡馆。au café 表示在咖啡馆。|Un café can mean a cup of coffee or a café. Au café means at the café.
croissant|羊角面包|croissant|n.m.|kʁwa.sɑ̃|Je voudrais un croissant au beurre.|我想要一个黄油羊角面包。|I’d like a butter croissant.|croissant 也指弯月，如 un croissant de lune。|A crescent moon is un croissant de lune.
lait|牛奶|milk|n.m.|lɛ|Tu prends ton café avec du lait ?|你喝咖啡加牛奶吗？|Do you take milk in your coffee?|表示不定量的牛奶时用 du lait。|Use du lait for an unspecified amount of milk.
sucre|糖|sugar|n.m.|sykʁ|Je bois mon café sans sucre.|我喝咖啡不加糖。|I drink my coffee without sugar.|un sucre 在咖啡馆里常指一块方糖。|In a café, un sucre often means a sugar cube.
terrasse|露台|terrace|n.f.|te.ʁas|On s’installe en terrasse ?|我们坐在露台上好吗？|Shall we sit outside?|在露天座位用餐常说 manger en terrasse。|Manger en terrasse means to eat outside at a restaurant.
serveur|服务员|waiter|n.m.|sɛʁ.vœʁ|Le serveur nous apporte la carte.|服务员给我们拿来菜单。|The waiter brings us the menu.|阴性形式为 serveuse。这个词也可以指服务器。|The feminine form is serveuse. Serveur can also mean a computer server.
journal|报纸|newspaper|n.m.|ʒuʁ.nal|Il lit le journal tous les matins.|他每天早上都读报。|He reads the paper every morning.|复数为 journaux。journal intime 指私人日记。|The plural is journaux. A journal intime is a diary.
beurre|黄油|butter|n.m.|bœʁ|Je mets du beurre sur ma tartine.|我在面包片上抹黄油。|I put butter on my toast.
boulangerie|面包店|bakery|n.f.|bu.lɑ̃ʒ.ʁi|La boulangerie ouvre à sept heures.|面包店七点开门。|The bakery opens at seven.
vache|奶牛|cow|n.f.|vaʃ|La vache broute dans le pré.|奶牛在草地上吃草。|The cow is grazing in the meadow.
doux|柔和的；甜的|mild · sweet|adj.|du|Ce vin est doux et fruité.|这款葡萄酒甘甜，带有果香。|This wine is sweet and fruity.|阴性形式为 douce。说食品含糖常用 sucré。|The feminine is douce. Use sucré for sugary foods.
sucré|甜的|sweet|adj.|sy.kʁe|Ce gâteau est trop sucré.|这块蛋糕太甜了。|This cake is too sweet.
soleil|阳光；太阳|sun · sunshine|n.m.|sɔ.lɛj|On déjeune au soleil.|我们在阳光下吃午饭。|We’re having lunch in the sun.
chaise|椅子|chair|n.f.|ʃɛz|Cette chaise est libre ?|这把椅子有人坐吗？|Is this chair free?
commander|点餐|to order|v.|kɔ.mɑ̃.de|Vous voulez commander maintenant ?|您现在要点餐吗？|Would you like to order now?
actualité|时事|current affairs|n.f.|ak.tɥa.li.te|Je suis l’actualité à la radio.|我听广播了解时事。|I follow the news on the radio.
lire|阅读|to read|v.|liʁ|J’aime lire au calme.|我喜欢安静地读书。|I like to read in peace.
tasse|杯子|cup|n.f.|tas|Une tasse de thé, s’il vous plaît.|请给我一杯茶。|A cup of tea, please.
grain|颗粒；豆|grain · bean|n.m.|ɡʁɛ̃|Je mouds les grains de café.|我在磨咖啡豆。|I’m grinding the coffee beans.
amer|苦的|bitter|adj.|a.mɛʁ|Ce café est un peu amer.|这咖啡有点苦。|This coffee is a little bitter.
chaud|热的|hot|adj.|ʃo|Attention, c’est chaud !|小心，烫！|Careful, it’s hot!
boire|喝|to drink|v.|bwaʁ|Tu veux boire quelque chose ?|你想喝点什么吗？|Would you like something to drink?
matin|早晨|morning|n.m.|ma.tɛ̃|Le matin, je marche un peu.|早晨我会走一会儿。|I walk a little in the morning.
parfum|香气；香水|scent · perfume|n.m.|paʁ.fœ̃|J’adore le parfum du café.|我喜欢咖啡的香气。|I love the smell of coffee.
caféine|咖啡因|caffeine|n.f.|ka.fe.in|Le thé contient de la caféine.|茶含有咖啡因。|Tea contains caffeine.
eau|水|water|n.f.|o|Une carafe d’eau, s’il vous plaît.|请给我一壶水。|A jug of water, please.
thé|茶|tea|n.m.|te|Je préfère le thé vert.|我更喜欢绿茶。|I prefer green tea.
pain|面包|bread|n.m.|pɛ̃|Ça sent le pain frais.|闻起来像刚出炉的面包。|It smells like fresh bread.
farine|面粉|flour|n.f.|fa.ʁin|Ajoutez un peu de farine.|加一点面粉。|Add a little flour.
four|烤箱|oven|n.m.|fuʁ|Le pain sort du four.|面包刚出炉。|The bread is fresh from the oven.
croustillant|酥脆的|crispy|adj.|kʁus.ti.jɑ̃|Le pain est encore croustillant.|面包还很脆。|The bread is still crispy.
frais|新鲜的；凉爽的|fresh · cool|adj.|fʁɛ|Il fait frais ce matin.|今天早上天气凉爽。|It’s cool this morning.
crème|奶油|cream|n.f.|kʁɛm|J’ajoute un peu de crème.|我加一点奶油。|I add a little cream.
fromage|奶酪|cheese|n.m.|fʁɔ.maʒ|Tu veux du fromage ?|你要吃奶酪吗？|Would you like some cheese?
ferme|农场|farm|n.f.|fɛʁm|Mes parents vivent à la ferme.|我父母住在农场。|My parents live on a farm.
herbe|草|grass|n.f.|ɛʁb|On s’allonge dans l’herbe.|我们躺在草地上。|We lie down on the grass.
blanc|白色的|white|adj.|blɑ̃|Le chat est blanc.|这只猫是白色的。|The cat is white.
morceau|块；片|piece|n.m.|mɔʁ.so|Tu veux un morceau de chocolat ?|你想要块巧克力吗？|Would you like a piece of chocolate?
chocolat|巧克力|chocolate|n.m.|ʃɔ.kɔ.la|Elle aime le chocolat noir.|她喜欢黑巧克力。|She likes dark chocolate.
gâteau|蛋糕|cake|n.m.|ɡɑ.to|On partage un gâteau ?|我们分一块蛋糕好吗？|Shall we share a cake?
miel|蜂蜜|honey|n.m.|mjɛl|Je sucre mon thé avec du miel.|我用蜂蜜给茶添点甜味。|I sweeten my tea with honey.
ombre|阴凉处；影子|shade · shadow|n.f.|ɔ̃bʁ|Restons à l’ombre.|我们待在阴凉处吧。|Let’s stay in the shade.
table|桌子|table|n.f.|tabl|Une table pour deux, s’il vous plaît.|请给我们一张两人桌。|A table for two, please.
rue|街道|street|n.f.|ʁy|La rue est calme le soir.|晚上街上很安静。|The street is quiet at night.
été|夏天|summer|n.m.|e.te|En été, les journées sont longues.|夏天白昼很长。|The days are long in summer.
pluie|雨|rain|n.f.|plɥi|La pluie commence à tomber.|开始下雨了。|It’s starting to rain.
ciel|天空|sky|n.m.|sjɛl|Le ciel est bleu.|天空是蓝色的。|The sky is blue.
carte|菜单；地图|menu · map|n.f.|kaʁt|Puis-je voir la carte ?|我可以看一下菜单吗？|May I see the menu?
pourboire|小费|tip|n.m.|puʁ.bwaʁ|Ils laissent un pourboire.|他们留下了小费。|They leave a tip.
addition|账单|bill|n.f.|a.di.sjɔ̃|L’addition, s’il vous plaît.|请结账。|The bill, please.
payer|付款|to pay|v.|pe.je|Je peux payer par carte ?|我可以刷卡吗？|Can I pay by card?
client|顾客|customer|n.m.|kli.jɑ̃|Le client attend sa commande.|顾客在等他点的餐。|The customer is waiting for his order.
restaurant|餐厅|restaurant|n.m.|ʁɛs.to.ʁɑ̃|On va au restaurant ce soir ?|今晚去餐厅吃饭吗？|Shall we eat out tonight?
article|文章|article|n.m.|aʁ.tikl|J’ai lu un article sur Paris.|我读了一篇关于巴黎的文章。|I read an article about Paris.
presse|新闻界|press|n.f.|pʁɛs|Elle travaille dans la presse.|她在新闻界工作。|She works in journalism.
livre|书|book|n.m.|livʁ|Je viens de finir ce livre.|我刚读完这本书。|I just finished this book.
écrire|写|to write|v.|e.kʁiʁ|Je vais écrire une lettre.|我要写一封信。|I’m going to write a letter.
papier|纸|paper|n.m.|pa.pje|Tu as une feuille de papier ?|你有一张纸吗？|Do you have a sheet of paper?
Paris|巴黎|Paris|n.pr.|pa.ʁi|J’habite à Paris depuis un an.|我在巴黎住了一年了。|I’ve lived in Paris for a year.
voyage|旅行|trip · journey|n.m.|vwa.jaʒ|Bon voyage !|旅途愉快！|Have a good trip!
train|火车|train|n.m.|tʁɛ̃|On prend le train pour Lyon.|我们乘火车去里昂。|We’re taking the train to Lyon.
gare|火车站|station|n.f.|ɡaʁ|La gare est tout près.|火车站就在附近。|The station is very close.
billet|票|ticket|n.m.|bi.jɛ|J’ai acheté mon billet en ligne.|我在网上买了票。|I bought my ticket online.
valise|行李箱|suitcase|n.f.|va.liz|Ma valise est prête.|我的行李箱收拾好了。|My suitcase is packed.
musée|博物馆|museum|n.m.|my.ze|Le musée est fermé le lundi.|博物馆星期一闭馆。|The museum is closed on Mondays.
ville|城市|city|n.f.|vil|On explore la ville à pied.|我们步行探索这座城市。|We explore the city on foot.
mer|大海|sea|n.f.|mɛʁ|Je passe l’été au bord de la mer.|我在海边过夏天。|I spend the summer by the sea.
plage|海滩|beach|n.f.|plaʒ|On marche sur la plage.|我们在沙滩上散步。|We walk along the beach.
bleu|蓝色的|blue|adj.|blø|Il porte un pull bleu.|他穿着蓝色毛衣。|He’s wearing a blue sweater.
chat|猫|cat|n.m.|ʃa|Le chat dort sur ma chaise.|猫在我的椅子上睡觉。|The cat is sleeping on my chair.
chien|狗|dog|n.m.|ʃjɛ̃|Je promène mon chien.|我在遛狗。|I’m walking my dog.
maison|房子；家|house · home|n.f.|mɛ.zɔ̃|Je rentre à la maison.|我回家了。|I’m going home.
jardin|花园|garden|n.m.|ʒaʁ.dɛ̃|On mange dans le jardin.|我们在花园里吃饭。|We eat in the garden.
fleur|花|flower|n.f.|flœʁ|Cette fleur sent bon.|这朵花很香。|This flower smells lovely.
arbre|树|tree|n.m.|aʁbʁ|Je lis sous un arbre.|我在树下看书。|I read under a tree.
amour|爱|love|n.m.|a.muʁ|C’est une histoire d’amour.|这是一个爱情故事。|It’s a love story.
ami|朋友|friend|n.m.|a.mi|Je retrouve un ami au café.|我和一位朋友在咖啡馆见面。|I’m meeting a friend at the café.
bonjour|你好|hello|interj.|bɔ̃.ʒuʁ|Bonjour, comment allez-vous ?|您好，您好吗？|Hello, how are you?
merci|谢谢|thank you|interj.|mɛʁ.si|Merci pour votre aide.|谢谢您的帮助。|Thank you for your help.
français|法语|French|n.m.|fʁɑ̃.sɛ|J’apprends le français.|我在学法语。|I’m learning French.
mot|单词|word|n.m.|mo|Que veut dire ce mot ?|这个词是什么意思？|What does this word mean?
pomme|苹果|apple|n.f.|pɔm|Je mange une pomme.|我在吃苹果。|I’m eating an apple.
rouge|红色的|red|adj.|ʁuʒ|Cette rose est rouge.|这朵玫瑰是红色的。|This rose is red.
fruit|水果|fruit|n.m.|fʁɥi|Quel est ton fruit préféré ?|你最喜欢什么水果？|What’s your favorite fruit?`
for(const line of raw.split('\n')){
 const [w,zh,en,pos,ipa,fr,cn,eng,note,tip]=line.split('|')
 lex.set(key(w),{w,zh,en,pos,ipa,fr,cn,eng,note,tip})
}
export const groups=[
'café tasse boire grain parfum matin caféine thé eau','café croissant lait sucre terrasse serveur journal','croissant beurre boulangerie pain farine four gâteau chocolat','sucre morceau miel gâteau chocolat crème','lait vache ferme fromage beurre crème','vache ferme herbe jardin','terrasse soleil chaise table ombre rue été','soleil ciel été ombre pluie','serveur commander addition carte client payer pourboire restaurant table','journal article actualité lire presse papier écrire livre','Paris voyage ville musée rue train café','voyage valise gare billet train carte','voyage mer plage été soleil eau','chat chien maison jardin chaise lait','fleur jardin arbre parfum amour ombre','bonjour merci ami amour café','français mot écrire lire livre ami','pomme fruit arbre jardin gâteau'
].map(s=>s.split(' '))
export const traits=['café amer chaud','croissant croustillant frais','lait blanc frais chaud','sucre blanc sucré doux','chocolat amer sucré chaud','miel doux sucré','pain frais croustillant','ciel bleu','mer bleu','eau frais','soleil chaud','pomme rouge sucré','fleur rouge','chat blanc doux','gâteau sucré','thé chaud amer','été chaud'].map(s=>s.split(' '))
export const related=(w:string,attr=false)=>[...new Set((attr?traits:groups).filter(a=>a.some(b=>key(b)==key(w))).flat())].filter(t=>key(t)!==key(w))
export const arts=new Map(['croissant','lait','serveur','sucre','café','terrasse','journal','paris','voyage','valise'].map((w,i)=>[w,Math.min(i,8)]))
export const fresh=():Forest=>{
 const nodes:Branch[]=[]
 function put(w:string,x:number,y:number,parent='',c=-1,rel=''){nodes.push({w,x,y,parent,c,rel})}
 put('café',0,0)
 put('croissant',-247,-184,'café',0,'搭配')
 put('lait',-312,0,'café',1,'配料')
 put('sucre',-247,184,'café',2,'调味')
 put('terrasse',247,-184,'café',3,'地点')
 put('serveur',312,0,'café',4,'人物')
 put('journal',247,184,'café',5,'阅读')
 put('boulangerie',-503,-232,'croissant',0)
 put('beurre',-503,-137,'croissant',0)
 put('vache',-554,0,'lait',1)
 put('sucré',-503,184,'sucre',2)
 put('soleil',503,-232,'terrasse',3)
 put('chaise',503,-137,'terrasse',3)
 put('commander',554,0,'serveur',4)
 put('actualité',503,184,'journal',5)
 return {active:'initial',trees:[{id:'initial',title:'巴黎咖啡馆',nodes}],stars:[],learned:[],edits:{}}
}
