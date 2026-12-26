/* The message writer. A message is built from an opening, a line about the person, and a close,
   all in one tone. Nothing here states the sender's or receiver's gender or age.
   groups: which lines a relationship uses. polite: Hinglish uses "aap". mild: gentler jokes. */
const TONES={warm:'Warm',funny:'Funny',romantic:'Romantic',formal:'Formal',hinglish:'Hinglish',rhyme:'Rhyming',short:'Short'};
const WHO={
b:[['wife','Wife','love'],['husband','Husband','love'],['partner','Girlfriend, boyfriend or partner','love'],['mum','Mum','parent'],['dad','Dad','parent'],['brother','Brother','sib'],['sister','Sister','sib'],['bestie','Best friend','friend'],['friend','Friend','friend'],['child','Son or daughter','child'],['kid','A young child','kid'],['grand','Grandparent','grand'],['cousin','Cousin','cousin'],['elder','Aunt, uncle or in-law','elder'],['work','Colleague','work'],['boss','Boss','boss'],['teacher','Teacher','teacher']],
a:[['wife','My wife','love'],['husband','My husband','love'],['partner','My partner','love'],['parents','My parents','parents'],['grands','My grandparents','grands'],['sib','Brother or sister','sib'],['child','Son or daughter','child'],['friends','Friends','friends'],['elder','Aunt, uncle or in-laws','elder'],['work','Colleague','work'],['couple','Any couple','couple']]};
const POLITE=['parent','grand','elder','boss','teacher','parents','grands'],MILD=['kid','grand','elder','work','boss','teacher','parents','grands'],NO_FORMAL=['love','kid','sib','friend','cousin','child','friends'];

const LINES={
b:{
open:{
 warm:['Today is all about you, as it should be.','I hope today starts with something sweet and only gets better.','Another year of you is well worth celebrating.','I’ve been looking forward to your day.','However you spend today, I hope you feel properly celebrated.','Of all the days in the year, this is one of my favourites.'],
 funny:['Congratulations on another successful lap around the sun.','You’re not getting older, you’re becoming a classic.','I was going to make an age joke, but I value my safety.','Another year older and still no instruction manual.','The candles now cost more than the cake.','I got you this card because the thought counts, and thoughts are free.'],
 mild:['Breaking news: it’s your birthday!','Today’s only task is to be celebrated.','The cake committee has met, and you win.','By official order, today is all yours.'],
 formal:['Wishing you a very happy birthday.','Please accept my warmest wishes on your birthday.','On your birthday, I would like to send you my very best wishes.','Many happy returns of the day.'],
 romantic:['My favourite day of the year is the one that brought you here.','Every year I think I couldn’t love you more, and every year I’m wrong.','Happy birthday, my love.','Today I get to celebrate the best thing that ever happened to me.'],
 hinglish:['Janamdin mubarak ho!','Happy wala birthday!','Aaj toh full celebration banta hai!','Party toh banti hai!','Aaj ka din sabse special hai!']},
close:{
 warm:['I hope this year is your kindest one yet.','Here’s to a year of good news and good people.','Have the loveliest day.','Save me a slice of cake.','May everything you’re hoping for find its way to you.','I’m so glad you were born.'],
 funny:['Now eat the cake before someone mentions calories.','Your present is my company. You’re welcome.','Party hard, then be in bed by ten.','Don’t count the candles, just enjoy the glow.','You can act your age tomorrow.'],
 mild:['There will be cake. This is not a drill.','Enjoy every single crumb.','Have a day with no chores in it.','Extra icing is strongly advised.'],
 formal:['May the year ahead bring you good health, happiness and success.','I wish you a wonderful day and a rewarding year ahead.','With sincere good wishes for all that lies ahead.'],
 romantic:['I’ll be right beside you for all the ones to come.','I love you, today and on every ordinary day in between.','Make a wish. Mine already came true.','Here’s to us, and today, to you most of all.'],
 hinglish:['Hamesha khush raho!','Mere liye cake bachake rakhna!','Yeh saal sabse best ho!','Ab batao, party kab hai?','Dher saara pyaar!'],
 polite:['Aap hamesha khush rahiye!','Aapko dher saari khushiyan milein!','Yeh saal aapke liye sabse best ho!','Mere liye cake zaroor bachaiyega!']},
mid:{
 love:{warm:['You make our days feel like the best place to be.','You’re the first person I want to tell everything to.','Thank you for your patience, your laugh and the way you look after everyone.','Life with you is my favourite kind of ordinary.'],
  funny:['I love you more than my phone, and you know how serious that is.','You’re still the person I most want to annoy for the rest of my life.','I’d share my last bite of dessert with you. Probably.','Thank you for pretending not to hear me snore.'],
  romantic:['You’re the calm in my chaos and the best part of every day.','I would find you again in any lifetime.','One smile from you still undoes me completely.','Everything is softer and brighter because you’re in it.','You are my home, wherever we happen to be.'],
  hinglish:['Tumhare bina sab kuch adhoora lagta hai.','Tum ho toh har din special hai.','Meri life ka best part tum ho.','Tumhari ek smile aur mera poora din ban jaata hai.']},
 parent:{warm:['Everything I’m proud of in myself started with you.','Your love has been the steadiest thing in my life.','Thank you for every meal, every lift and every worry you kept to yourself.','I understand more every year how much you did for us.'],
  funny:['I turned out brilliantly, so well done you.','Thank you for never sending me back, even when you were tempted.','You were right about almost everything. This is the only time I’ll put it in writing.','Sorry about the teenage years. All of them.'],
  formal:['Your guidance and values have shaped everything I do.','I am deeply grateful for all you have done for our family.','Your strength and generosity are an example to us all.'],
  hinglish:['Aapke bina ghar, ghar nahi lagta.','Jo bhi hoon, aapki wajah se hoon.','Aapka pyaar hi meri sabse badi taakat hai.','Aapne humare liye jo kiya, uska koi hisaab nahi.']},
 grand:{warm:['Your stories and your kindness are the best things I’ve inherited.','You make everyone around you feel loved without even trying.','Some of my happiest memories have you in them.'],
  funny:['You still have more energy than the rest of us put together.','You’ve earned the right to do exactly as you please, so nothing changes.','Thank you for every treat my parents never found out about.'],
  formal:['Your wisdom and affection are a blessing to our whole family.','Our family is what it is because of you.'],
  hinglish:['Aapki kahaniyan aaj bhi sabse best hain.','Aapka aashirwad hamesha saath rahe.','Aapke saath bitaya har pal khaas hai.']},
 sib:{warm:['Growing up with you was the best luck I ever had.','You were my first friend and you’re still my safest secret-keeper.','No matter how far apart we live, you’ll always feel like home.'],
  funny:['I’d give you a kidney, but please don’t touch my charger.','You’re my favourite sibling. Don’t show this to anyone.','Thank you for taking the blame that one time. And the other times.','We both know who the favourite is, so let’s not spoil your day.'],
  hinglish:['Ladaai apni jagah, pyaar apni jagah.','Aaj remote tumhara, kal se phir ladaai!','Mummy ka favourite kaun hai, yeh behes aaj nahi.']},
 child:{warm:['Watching you become who you are is the joy of my life.','You make me proud every day, in big ways and small ones.','You’ll always be the best thing I ever did.'],
  funny:['You cost more than a car, and you’re worth every bit of it.','I still remember when you thought I knew everything. Good times.','You got your good looks from me. The rest is your own work.'],
  hinglish:['Tum humari duniya ho.','Humare ghar ki raunak tum ho.','Tumhari khushi mein hi humari khushi hai.']},
 kid:{warm:['You’re kind, clever and very, very good at being you.','You make everyone around you smile.','The world is much more fun with you in it.'],
  funny:['Today’s menu is cake, followed by cake.','You’re now officially too big to blame it on the dog.','Vegetables are cancelled until tomorrow.'],
  hinglish:['Aaj sirf masti, no homework!','Tumhari smile sabse cute hai!','Aaj jitna cake chahiye, utna milega!']},
 friend:{warm:['You make ordinary days feel like stories worth telling.','Thank you for always showing up, especially when I said I was fine.','Good friends are rare, and I got one of the best.','Everything is more fun when you’re there.'],
  funny:['You know too much about me, so we have to stay friends forever.','We’ve made some terrible decisions together. Here’s to a few more.','I’d help you move house. That’s how serious this is.','Our group chat would be nothing without your voice notes.'],
  hinglish:['Dost toh bahut hain, par tum alag level ho!','Chai, gossip aur tum: bas itna kaafi hai!','Humari dosti ka koi expiry date nahi!']},
 cousin:{warm:['You were my first partner in crime, and you’re still the best one.','Family gatherings only really start when you walk in.','You’re half cousin, half best friend.'],
  funny:['We’ve survived every family function together, and that makes us veterans.','Whenever an aunty asks about my plans, I look for you.','We share grandparents, jokes and absolutely no blame.'],
  hinglish:['Family functions tumhare bina bore hain!','Cousin kam, partner in crime zyada!','Humari masti ke kisse aaj bhi famous hain!']},
 elder:{warm:['Thank you for always making me feel so welcome.','Your kindness means more to me than I say.','Our family is lucky to have you at the heart of it.'],
  funny:['You’re proof that the coolest people in the family come with experience.','Thank you for always insisting I eat a little more.','Your advice is excellent, even when I ignore it.'],
  formal:['Your warmth and good counsel mean a great deal to our family.','It is a privilege to celebrate with you.'],
  hinglish:['Aapka pyaar aur aashirwad hamesha bana rahe.','Aapke ghar ki chai ka koi jawab nahi!','Aap ho toh family complete hai.']},
 work:{warm:['Working with you makes even Mondays bearable.','Thank you for your help, your humour and your good sense.','The team is better, and much more fun, because of you.'],
  funny:['This card was approved in a meeting that could have been an email.','May your inbox be empty and your cake be large.','Please treat this card as a calendar invite for cake.'],
  formal:['It is a pleasure to work alongside you.','Your dedication is valued by everyone on the team.'],
  hinglish:['Aaj ke liye saari meetings cancel!','Office mein masti tumhari wajah se hai!','Aaj deadline sirf cake ki hai!']},
 boss:{warm:['Thank you for your guidance and for believing in the team.','I’ve learned so much from the way you lead.','You make people want to do their best work.'],
  funny:['I’ve marked your cake as urgent and high priority.','Please consider this card my best work this quarter.','The team has agreed that cake is a key deliverable.'],
  formal:['Your leadership is an inspiration to all of us.','I am grateful for your guidance and support.'],
  hinglish:['Aapse har din kuch naya seekhne ko milta hai.','Aaj ka agenda sirf ek hai: cake!','Aapke saath kaam karna khushi ki baat hai.']},
 teacher:{warm:['You taught me far more than what was in the books.','Your patience made all the difference to me.','I still carry your lessons with me.'],
  funny:['I promise this card was not copied from the person next to me.','There’s no homework today, and no marking either.','Please don’t check this card for spelling.'],
  formal:['Your wisdom and encouragement have guided me well beyond the classroom.','I remain grateful for everything you taught me.'],
  hinglish:['Aapki seekh hamesha saath rahegi.','Aap jaise teacher sabko milein!','Aapne padhaya bhi aur sambhala bhi.']}},
own:{mum:{warm:['Nobody gives hugs like yours.'],funny:['Yes, I’ve eaten. Yes, I’m wearing a jacket.'],hinglish:['Maa ke haath ke khane ka koi muqabla nahi.']},dad:{warm:['You always made the difficult things look easy.'],funny:['Your jokes are still terrible, and I’ve started telling them.'],hinglish:['Papa ho toh aap jaise!']},
 brother:{warm:['You’ve had my back since before I knew I needed it.'],hinglish:['Bhai ho toh tumhare jaisa!']},sister:{warm:['You’re the one I call first, for good news and bad.'],hinglish:['Behen ho toh tumhare jaisi!']},bestie:{warm:['You’re the family I got to choose.'],funny:['If we ever stop being friends, you’ll have to sign something.'],hinglish:['Best friend nahi, family ho tum!']}},
rhyme:{love:['Another candle, another year,\nand every one is better with you here.\nBlow them out and hold my hand,\nyou’re more than anything I planned.','If I could wrap the moon for you,\nI’d add a star or two.\nBut since they’re hard to post, my love,\nthis card will have to do.','You take the bigger slice of cake,\nand half the blanket too.\nI’d give you all of both, my dear,\nas long as I get you.','Let’s leave the washing up a bit,\nand keep one little candle lit.\nA slice of cake, your hand in mine,\nthere’s nowhere better I could sit.','They say that wishes can’t be told,\nso I’ll just whisper, warm and bold:\nI made mine many years ago,\nand here you are, all lit aglow.'],
 any:['Here’s to laughter, here’s to cake,\nhere’s to every wish you make.\nMay your year be bright and new,\nand full of people who love you.','A little cake, a little cheer,\nthe very best of all this year.\nMay good things find you, big and small,\nand may you get to keep them all.','Blow the candles, cut the cake,\ndance until the neighbours wake.\nToday’s the day we all agree\nthere’s no place we would rather be.','One more year of being you,\none more wish that might come true.\nEat the icing, make some noise,\nand fill the day with simple joys.','May your tea be hot, your cake be tall,\nyour phone be full of friends who call.\nMay every hour be warm and slow,\nand luck go everywhere you go.']},
short:{love:['Happy birthday to my favourite person.','You, me and cake. That’s the whole plan.','Forever glad you’re mine.','All my love, today and always.','Every candle, every wish, every year: you.'],
 any:['Wishing you a day as brilliant as you are.','Have a wonderful day. You deserve it.','Big wishes, bigger cake.','Here’s to you, today and all year.','Hope today is full of your favourite things.','Smile, make a wish, have seconds.','Thinking of you and sending the happiest of wishes.']}},

a:{
open:{
 warm:['Happy anniversary to a truly lovely pair.','Another year of the two of you is well worth celebrating.','What a lovely day to celebrate you both.','Here’s to the two of you and the life you’ve built.'],
 warmLove:['Another year with you, and I’d do it all again.','Happy anniversary to the person I’d still choose first.','Look how far we’ve come.','Today I’m thinking of every little thing that brought us here.'],
 funny:['Congratulations on another year of agreeing what to have for dinner.','Another year together, and nobody has run away.','You two make marriage look easy, which is very suspicious.','Well done on another year of sharing one blanket.'],
 funnyLove:['Another year, and you still haven’t traded me in.','We’ve officially been together longer than most of my phones.','Happy anniversary to the only person who knows where everything is.','Still married. Still can’t agree on the fan speed.'],
 mild:['Breaking news: you two are still wonderful together.','By official order, today belongs to the two of you.','The cake committee has voted, and it’s unanimous.'],
 formal:['Wishing you both a very happy anniversary.','Please accept my warmest congratulations on your anniversary.','On this special occasion, I send you both my very best wishes.'],
 romantic:['Of all the days I’ve lived, the best ones have you in them.','I’d marry you again tomorrow.','Happy anniversary, my love.','You were the best decision I ever made.'],
 hinglish:['Shaadi ki saalgirah mubarak ho!','Happy wali anniversary!','Aaj toh celebration banta hai!','Pyaar ka ek aur saal mubarak ho!'],
 hinglishLove:['Humari saalgirah mubarak ho!','Happy wali anniversary, jaan!','Hum dono ka ek aur saal!']},
close:{
 warm:['Wishing you many more years of happiness together.','May your home always be full of laughter.','Here’s to all the memories still to come.','Have a wonderful day, just the two of you.'],
 warmLove:['Here’s to everything we haven’t done yet.','I can’t wait for the next chapter.','Thank you for all of it.','Let’s keep going, you and me.'],
 funny:['Here’s to many more years of saying “you choose”.','May the best one win the remote tonight.','Celebrate properly. The dishes can wait.'],
 funnyLove:['I promise to keep stealing the blanket and to love you more than ever.','You’re stuck with me now.','Dinner’s on me. Possibly literally.'],
 mild:['There will be cake. This is not a drill.','Enjoy every minute, and every crumb.','Have a day with no chores in it.'],
 formal:['May the years ahead bring you continued happiness and good health.','I wish you many more years of joy together.','With sincere good wishes for the future.'],
 romantic:['I’d choose you again, every single time.','Yours, today and for all the days after.','I love you more than I did yesterday, and less than I will tomorrow.','Here’s to forever, one ordinary day at a time.'],
 hinglish:['Aise hi hamesha saath raho!','Jodi salamat rahe!','Yeh pyaar hamesha bana rahe!','Party kab hai?'],
 polite:['Aap dono hamesha khush rahiye!','Aapki jodi salamat rahe!','Aapka saath hamesha bana rahe!'],
 hinglishLove:['Bas aise hi saath chalte rahein!','Har janam mein tum hi milna!','I love you, hamesha!']},
mid:{
 love:{warm:['Thank you for the laughter, the patience and the quiet mornings.','You’ve been my best friend through every bit of it.','With you, even the difficult days have been good ones.','I love the life we’ve made, in all its small details.'],
  funny:['I love you more than sleeping in, which is saying something.','You still laugh at my jokes, and I’m grateful for the effort.','We make an excellent team, especially when ordering food.','You’re still my favourite notification.'],
  romantic:['You are my favourite place, my calm and my greatest adventure.','I still look for you first in every room.','You turned my life into a love story.','Everything good in my life has your name on it.'],
  hinglish:['Tumhare saath har din ek celebration hai.','Tum ho toh sab kuch hai.','Tumhara saath meri sabse badi khushi hai.','Chai tumhare haath ki, aur saath zindagi bhar ka!']},
 parents:{warm:['Thank you for showing us what love looks like on ordinary days.','Everything good in our family started with the two of you.','You taught us how to love by how you love each other.'],
  funny:['You raised us and you still like each other. Remarkable.','Thank you for staying so happily married despite having us.','You’ve survived each other and our teenage years.'],
  formal:['Your partnership is the foundation of our whole family.','You have set a beautiful example for all of us.'],
  hinglish:['Aap dono humari inspiration ho.','Aap dono se hi humara ghar, ghar hai.','Aapki jodi sabse best hai.']},
 grands:{warm:['So many years, and you still make each other smile.','Our whole family grew from the love between you.','Your story is my favourite one in the family.'],
  funny:['After all these years, you still argue about the tea like newlyweds.','You two are the original relationship goals.','You’ve been together longer than colour television was common.'],
  formal:['Your devotion to one another is an inspiration to every generation.','You have given our family its greatest example.'],
  hinglish:['Aap dono ki jodi misaal hai.','Aapka aashirwad hamesha bana rahe.','Itne saal, aur pyaar aaj bhi waisa hi!']},
 sib:{warm:['I love seeing you so happy together.','You found the right person, and we got a new favourite relative.','You two bring out the best in each other.'],
  funny:['I still can’t believe someone volunteered to live with my sibling.','To the brave person who married into this family: respect.','I grew up with one of you, so I know what the other is dealing with.'],
  hinglish:['Tum dono ki jodi super hit hai!','Tum dono saath mein kamaal ho!','Family ki sabse cute jodi tum dono ho!']},
 child:{warm:['Seeing you both so happy is all I ever wanted.','You’ve built a home full of love, and I’m so proud of you.','You two are a joy to watch.'],
  funny:['You’re doing brilliantly, and I’m only slightly taking credit.','You two are welcome for dinner any time. Bring dessert.','I knew this one was a keeper before you did.'],
  hinglish:['Tum dono humari khushi ho.','Tum dono ko saath dekhkar dil khush ho jaata hai.','Humara aashirwad hamesha tumhare saath hai.']},
 friends:{warm:['You two make love look easy, though we know it takes heart.','Your home is one of my favourite places to be.','Being around the two of you makes everyone happier.'],
  funny:['You’re the couple everyone else is quietly competing with.','Please stop being so perfect. The rest of us have to go home together.','Thank you for letting me be the third wheel so often.'],
  hinglish:['Tum dono ki jodi number one hai!','Couple goals matlab tum dono!','Tum dono ke bina har party adhoori hai!']},
 elder:{warm:['Your warmth together makes everyone feel at home.','It’s a joy to be part of a family with you two in it.','You make every gathering feel like a celebration.'],
  funny:['You two are still the best double act in the family.','Your secret is clearly good food and selective hearing.','You make the rest of us look like beginners.'],
  formal:['Your happiness together is a joy to our whole family.','You are a fine example of love and respect.'],
  hinglish:['Aap dono ki jodi sabse pyaari hai.','Aap dono ka pyaar aise hi bana rahe.','Aapke ghar mein hamesha khushiyan rahein.']},
 work:{warm:['It’s lovely to see you both so happy.','I hope you get to switch off and enjoy the day together.','You deserve a proper celebration.'],
  funny:['Please set your out-of-office to “celebrating”.','Your anniversary has been approved without revisions.','No meetings today, only cake.'],
  formal:['It is a pleasure to share in your happiness.','I hope you both enjoy a memorable celebration.'],
  hinglish:['Aaj office bhool jao, sirf celebrate karo!','Aaj ki meeting sirf cake ke saath!','Tum dono ke liye dher saari khushiyan!']},
 couple:{warm:['You two bring out the best in each other.','Your happiness is lovely to be around.','It takes heart, humour and a lot of shared snacks, and you have all three.'],
  funny:['You two are proof that opposites share a fridge.','You’ve mastered the art of nodding at the right moments.','Your teamwork is excellent, especially at buffets.'],
  formal:['Your commitment to one another is truly admirable.','May you continue to find joy in each other’s company.'],
  hinglish:['Tum dono saath mein kamaal ho!','Tum dono ki jodi super hit hai!','Tum dono ki khushi aise hi bani rahe!']}},
own:{},
rhyme:{love:['I’d choose the same hand every time,\nthe same old jokes, this bit of rhyme.\nAnother year has come and gone,\nand still you’re all I’m counting on.','You had me from the first hello,\nand all these years have let me know\nthat love is tea and holding hands,\nand laughing at our ruined plans.','We’ve danced through kitchens, rain and sun,\nand of all days, my favourite one\nis any day that ends with you,\nso here’s to all the next ones too.','You know my moods, you know my tea,\nyou know the very worst of me,\nand still you stay, and still you smile,\nand make it all feel so worthwhile.','No need for stars or violins,\nour kind of love is laughs and grins,\na shared dessert, a sleepy head,\nand all the things we’ve never said.'],
 any:['Here’s to the laughter, here’s to the years,\nhere’s to the hugs and the happiest tears.\nMay every tomorrow be sweeter than new,\nand love be the thing that comes home with you.','Two cups of tea, two chairs, one song,\ntwo people right where they belong.\nMay all the years still on their way\nbe just as lovely as today.','Raise a glass and cut the cake,\nfor every memory still to make.\nTwo good hearts and one good day,\nmay it always be this way.','Some love is loud, some love is slow,\nand yours has only learned to grow.\nSo here’s a wish from me to you:\na thousand happy mornings too.','You found each other, lucky pair,\nwith all the ups and downs you share.\nMay every year you add to this\nbegin and finish with a kiss.']},
short:{love:['Still you. Always you.','My favourite place is next to you.','You and me, again and again.','Best decision I ever made.','Here’s to us.'],
 any:['Here’s to the two of you, today and always.','To love, laughter and many more years.','Wishing you both the happiest of days.','Two lovely people, one lovely day.','Cheers to you both!','May the best be still to come.']}}};

const HEADS={
b:{title:['Happy Birthday','Hip hip hooray!','Another trip around the sun','Party time!','Born to sparkle','Janamdin Mubarak','It’s your day!','Birthday star','Happy Birthday to you','Let the cake begin','Many happy returns','Today we celebrate you','One year more wonderful','Aaj ka star!','You’re how old?','Hooray, it’s today!'],
 inside:['Make a wish!','Hooray for you!','Today is yours','Cake first','Let’s celebrate','Best day ever','Shine on','Khush raho!','Dream big','You’re the best','Party on!','Wish come true','Time to sparkle','Eat more cake','Here’s to you','Mauj karo!']},
a:{title:['Happy Anniversary','Still my favourite','Here’s to us','Two of a kind','Better together','To the happy couple','Saalgirah Mubarak','Happy Anniversary to you both','Love, then and now','Cheers to love','A perfect pair','Made for each other','Jodi No. 1','Another year of us','Happily ever after','Celebrating the two of you'],
 inside:['To many more','Always you','Love looks good on you','Then, now, always','Cheers to you two','My favourite story','Side by side','Pyaar hi pyaar','Hand in hand','Forever starts daily','Just the two of you','Love wins','Hamesha saath','You + me','Still in love','Happily, always']}};
/* headlines that only make sense between partners, or only to a couple */
const US=['Still my favourite','Here’s to us','Another year of us','Always you','My favourite story','You + me','Still in love'],YOU2=['To the happy couple','Happy Anniversary to you both','Celebrating the two of you','Cheers to you two','Just the two of you'];

const CHEEKY=['You’re how old?','Khush raho!','Mauj karo!','Party on!','Hip hip hooray!'],WED=/marr|shaadi|Happily ever/i;
const whoOf=(o,who)=>WHO[o].find(w=>w[0]===who)||WHO[o][0];
const tonesFor=(o,who)=>{const g=whoOf(o,who)[2];return Object.keys(TONES).filter(t=>t==='romantic'?g==='love':t==='formal'?!NO_FORMAL.includes(g):true)};
const headsFor=(o,who,k)=>{const love=whoOf(o,who)[2]==='love';return HEADS[o][k].filter(h=>o==='b'?!(MILD.concat('parent').includes(whoOf(o,who)[2])&&CHEEKY.includes(h)):!(love?YOU2:US).includes(h)&&!(who==='partner'&&WED.test(h)))};
const shuffled=l=>{l=[...l];for(let i=l.length;i>1;){const j=Math.floor(Math.random()*i--);[l[i],l[j]]=[l[j],l[i]]}return l};
/* Every message this relationship and tone can make, in random order, spaced so that neighbours never share their middle line. */
function messages(o,who,tone){const D=LINES[o],[id,,g]=whoOf(o,who),love=g==='love';
 if(tone==='rhyme'||tone==='short')return love?shuffled(D[tone].love):shuffled(D[tone].any);
 const pick=(part)=>{const P=D[part],L=love&&o==='a'&&P[tone+'Love'];if(L)return L;if(tone==='funny'&&MILD.includes(g))return P.mild;if(tone==='hinglish'&&part==='close'&&POLITE.includes(g))return P.polite;return P[tone]};
 const mids=shuffled([...D.mid[g][tone],...(D.own[id]?.[tone]||[])]),op=shuffled(pick('open')),cl=shuffled(pick('close')),out=[];
 for(let r=0;r<op.length*cl.length;r++)mids.forEach((m,i)=>out.push([op[(r+i)%op.length],m,cl[(r+Math.floor(r/op.length)+i*2)%cl.length]].join(' ')));
 return[...new Set(out)].filter(m=>who!=='partner'||!WED.test(m))}
