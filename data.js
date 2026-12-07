// Formula racing career scenario. Teams and opening line-ups reflect the
// announced 2026 grid; all performance, salaries and outcomes are game data.
export const TEAMS=[
 ['mcl','McLaren','MCL','#ff8700',91,93,91,90,90,122,[['NOR','Lando Norris',1,26,'GB',94,96,92,91,94,96],['PIA','Oscar Piastri',81,24,'AU',93,94,93,91,92,97]]],
 ['mer','Mercedes','MER','#24d9ba',94,90,90,91,91,135,[['RUS','George Russell',63,28,'GB',94,96,92,90,93,96],['ANT','Kimi Antonelli',12,19,'IT',88,91,85,87,88,99]]],
 ['rbr','Red Bull Racing','RBR','#5873ff',92,92,90,89,92,130,[['VER','Max Verstappen',3,28,'NL',98,98,97,96,98,99],['HAD','Isack Hadjar',6,21,'FR',86,88,84,86,87,96]]],
 ['fer','Ferrari','FER','#f84750',91,91,92,90,87,138,[['LEC','Charles Leclerc',16,28,'MC',95,98,92,93,93,97],['HAM','Lewis Hamilton',44,41,'GB',94,94,96,97,96,97]]],
 ['wil','Williams','WIL','#59a1ff',86,83,84,87,84,84,[['SAI','Carlos Sainz',55,31,'ES',91,90,93,94,91,93],['ALB','Alexander Albon',23,30,'TH',88,90,91,89,88,91]]],
 ['amr','Aston Martin','AST','#2aa87b',86,86,85,84,85,95,[['ALO','Fernando Alonso',14,44,'ES',92,92,96,95,96,96],['STR','Lance Stroll',18,27,'CA',83,83,86,86,85,88]]],
 ['rb','Racing Bulls','RB','#9cb0ff',84,84,85,86,82,70,[['LAW','Liam Lawson',30,24,'NZ',85,87,84,86,88,93],['LIN','Arvid Lindblad',41,18,'GB',82,85,80,83,84,98]]],
 ['has','Haas','HAA','#d7dde7',84,82,84,85,81,69,[['OCO','Esteban Ocon',31,29,'FR',87,87,89,91,88,90],['BEA','Oliver Bearman',87,20,'GB',86,88,83,86,87,97]]],
 ['aud','Audi','AUD','#e5e5e5',83,83,83,84,82,91,[['HUL','Nico Hülkenberg',27,38,'DE',87,90,92,91,87,91],['BOR','Gabriel Bortoleto',5,21,'BR',85,86,84,87,85,97]]],
 ['alp','Alpine','ALP','#ed88c7',84,82,83,85,81,77,[['GAS','Pierre Gasly',10,30,'FR',88,89,90,88,88,92],['COL','Franco Colapinto',43,22,'AR',83,86,81,84,85,94]]],
 ['cad','Cadillac','CAD','#c8b08a',80,80,81,82,79,79,[['PER','Sergio Pérez',11,36,'MX',88,86,90,94,91,92],['BOT','Valtteri Bottas',77,36,'FI',87,92,91,88,85,91]]]
].map(([id,name,code,color,power,aero,handling,reliability,crew,cash,drivers])=>({id,name,code,color,power,aero,handling,reliability,crew,cash,drivers}));
export const CIRCUITS=[
 ['호주','Albert Park','AU','03.08',58,83.5,2,1.02,.16,'M72 192 L73 85 Q75 65 100 74 L164 102 L190 73 L223 83 L208 134 L248 157 L234 212 L187 220 L170 250 L116 235 Z'],
 ['중국','Shanghai','CN','03.15',56,94.0,2,1.08,.12,'M67 192 L67 69 Q135 35 154 86 Q167 134 112 139 Q92 140 113 169 L193 175 L242 96 L267 105 L233 219 L121 230 L96 204 Z'],
 ['일본','Suzuka','JP','03.29',53,91.4,1,1.13,.27,'M52 189 L119 193 L161 132 L192 104 L229 144 L224 185 L193 209 L169 177 L113 89 L78 85 L64 119 L86 150 Z'],
 ['바레인','Sakhir','BH','04.12',57,94.6,3,1.19,.04],
 ['사우디아라비아','Jeddah','SA','04.19',50,91.0,3,.91,.03],
 ['마이애미','Miami','US','05.03',57,91.6,2,1.10,.20],
 ['캐나다','Gilles Villeneuve','CA','05.24',70,74.6,3,.92,.19],
 ['모나코','Monte Carlo','MC','06.07',78,73.0,0,.76,.13,'M59 186 L64 104 L118 75 L148 104 L127 140 L173 149 L199 118 L233 145 L257 184 L230 216 L172 207 L153 232 L103 233 Z'],
 ['바르셀로나','Catalunya','ES','06.14',66,80.5,2,1.22,.13],
 ['오스트리아','Red Bull Ring','AT','06.28',71,67.1,3,.96,.20,'M45 211 L65 74 L211 46 L250 87 L209 154 L155 181 L143 226 L98 243 Z'],
 ['영국','Silverstone','GB','07.05',52,91.1,2,1.20,.34,'M52 181 L64 71 L106 91 L139 62 L171 79 L156 107 L200 119 L241 82 L269 104 L228 166 L247 199 L218 235 L158 225 L137 188 L93 216 Z'],
 ['벨기에','Spa-Francorchamps','BE','07.19',44,107.2,3,1.13,.39,'M45 209 L61 103 L104 64 L195 45 L240 85 L217 128 L257 168 L224 220 L180 192 L147 247 L86 244 Z'],
 ['헝가리','Hungaroring','HU','07.26',70,79.7,1,1.06,.22],
 ['네덜란드','Zandvoort','NL','08.23',72,76.1,1,1.08,.24],
 ['이탈리아','Monza','IT','09.06',53,81.0,3,.81,.10,'M55 223 L56 105 L77 96 L72 76 L166 55 L179 87 L218 110 L249 163 Q272 206 222 229 Z'],
 ['마드리드','Madring','ES','09.13',57,88.8,2,1.03,.12],
 ['아제르바이잔','Baku','AZ','09.26',51,103.3,3,.88,.06,'M42 228 L42 80 L100 80 L100 140 L150 140 L150 95 L241 95 L241 183 L206 183 L206 226 Z'],
 ['싱가포르','Marina Bay','SG','10.11',62,95.3,1,1.21,.40],
 ['미국','COTA','US','10.25',56,97.3,3,1.15,.18],
 ['멕시코','Hermanos Rodríguez','MX','11.01',71,79.2,2,1.09,.12],
 ['브라질','Interlagos','BR','11.08',71,72.9,3,1.05,.34,'M72 226 L43 169 L85 72 L160 63 L211 84 L237 123 L197 147 L217 185 L155 208 L131 169 L95 180 Z'],
 ['라스베이거스','Las Vegas Strip','US','11.21',50,96.9,3,.83,.03],
 ['카타르','Lusail','QA','11.29',57,88.0,2,1.25,.04],
 ['아부다비','Yas Marina','AE','12.06',58,87.6,2,.96,.02]
].map(([name,track,flag,date,laps,base,overtake,wear,rain,path],i)=>({id:i,name,track,flag,date,laps,base,overtake,wear,rain,path:path||['M56 202 L62 85 L132 61 L172 90 L153 125 L224 119 L253 159 L210 235 L140 223 L115 251 Z','M64 205 L54 102 L117 75 L145 106 L205 65 L246 110 L215 146 L255 184 L224 226 L146 240 L116 206 Z','M57 218 L57 111 Q60 72 105 81 L151 100 L210 58 L253 104 L219 162 L234 205 L156 246 L127 217 Z'][i%3]}));
export const TYRES={S:{name:'SOFT',color:'#f15359',delta:-.55,wear:4.7},M:{name:'MEDIUM',color:'#f5ca45',delta:0,wear:3.1},H:{name:'HARD',color:'#e4e6ec',delta:.48,wear:2.1},I:{name:'INTER',color:'#59cc91',delta:2.0,wear:3.6},W:{name:'WET',color:'#69aaff',delta:4.0,wear:3.4}};
export const POINTS=[25,18,15,12,10,8,6,4,2,1];
export const PARTS=[['power','파워 유닛','직선 속도와 가속력',8,3],['aero','에어로 패키지','중·고속 코너와 효율',7,3],['handling','섀시 & 서스펜션','저속 코너와 타이어 관리',6,3],['reliability','내구성','고장 및 리타이어 확률',5,4],['crew','피트 크루','피트스톱 소요 시간',4,4]];
export const RESERVES=[
 ['DRU','Felipe Drugovich',25,'BR',84,91],['VST','Jak Crawford',21,'US',80,95],['MIN','Gabriele Minì',21,'IT',81,95],['BEG','Paul Aron',22,'EE',83,94],['DOO','Jack Doohan',23,'AU',83,92],['TSU','Yuki Tsunoda',25,'JP',87,92],['VET','Theo Pourchaire',22,'FR',83,94],['MAL','Zane Maloney',22,'BB',80,93],['DUN','Alex Dunne',20,'IE',81,97],['MAR','Victor Martins',24,'FR',83,92]
];
export const SOURCES=[['2026 시즌 개막 라인업','https://www.formula1.com/en/latest/article/who-are-the-2026-formula-1-drivers.3mVj9UTWK7Puz2QuScnzuz'],['2026 최초 발표 캘린더','https://corp.formula1.com/formula-1-and-fia-announce-2026-calendar/']];
