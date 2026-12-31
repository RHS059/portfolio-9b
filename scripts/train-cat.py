"""Rebuild the compact, local English search model. Run from repo root with numpy and scikit-learn. Uses only generated examples, no reader logs."""
import random, re, json, base64
from pathlib import Path
import numpy as np
from sklearn.neural_network import MLPClassifier
from sklearn.feature_extraction.text import CountVectorizer

rng=random.Random(701)
def variants(s): return s.split('|')
pre=variants('|find|find me|show|show me|could you track down|where can i find|which libraries have|can i get|do you have|tell me where to get|i need|i want|is|has anyone got|can i borrow|i need to pick up|i need a copy of|can you check for|looking for|i am looking for|what about|find a physical copy of|where is|i would like to borrow|can you get me|search for|locate|i need the book|find the print edition of|please look for|please find|can i check out|who has|can i pick up|who carries|which branch has|do any libraries have|does anyone have|please help me get|i have to read|i would like|can you help me locate|will you look up|i’m trying to find|help me find|could you find|where can i check out|can you see if|where can i borrow|can you locate|i need to read|i need to borrow|where could i find|check|does the library have|who has a copy of')
post=variants('|near me|close by|near cedar rapids|in cedar rapids|by tomorrow|in stock|in stock today|on the shelf|available|available near me|for class|at a library|in print|today please|on hand|available for pickup|right now|at the library|from the library|nearby|nearby today|in print near me|today|tomorrow|please|this week|near campus|locally|anywhere nearby|this afternoon|for my course|for a project|on reserve|as a paperback|that i can check out|in the area|that i can borrow today|for my class|at a nearby library|without a wait|on my reading list|in a library|near here|without waiting|available today|near my location|in the next few days|at any library|at any branch|on the shelves|to take home|that i could pick up|to check out|for school')
choices={
 'stock':variants('which of those have it|which ones have a copy|only ones with copies|can i pick it up|where can i get it|available now|who has this today|where is it on the shelf|can i take it home today|only available ones|who can lend it|which have copies in stock|is there a copy|what is in stock|what is ready to borrow|where can i check this out|how many copies are left|how many do they have|i do not want to wait|is it in|which branches have it right now|same book|refresh|check again|has it been checked out|is it still there|who actually has a copy|is this available|can i get this today|check availability|can i borrow this one|can i borrow it|who has it|what about an available copy|who has this on hand|is this in stock near me|can i get a copy right away|show available copies|any available|what is available|any copies left|filter by availability|skip the unavailable ones|can i pick this one up'),
 'near':variants('closest|nearest|how far away is the closest|show the closest one|pick the nearest|which one is closer|shortest trip|which is nearest to me|which is the closest available|closest with a copy|what is the nearest one with copies|where is the closest one|any closer ones|shortest distance|what is closest|which one should i go to|which one is closest|which one is closest to me|closest copy|nearest copy|shortest drive|which is a shorter walk'),
 'map':variants('give me directions|directions|how can i get there|take me there|map it|how do i get there|give me the address|where is that branch|directions please|how do i get to that library|can you show the map|navigate there|show me how to get there|i need directions|how far is it|open the map'),
 'library':variants('list nearby libraries|where are the libraries|show libraries|find a library|is there a library nearby|libraries around me|what libraries are close by|find me a library|find nearby libraries|any libraries|libraries nearby|show all libraries|libraries|what libraries are near me|public libraries near me|libraries around here|where is the nearest library|where is my local library|library locations|show branches|all locations|what branches are around'),
 'save':variants('save it|bookmark|bookmark this|remember this visit|save for later|keep this|save the details|save this one|save that branch|add it to my list|save my visit|add to my saved visits|can you save it|make a note of that|write that down|save that for me'),
 'hold':variants('put this on hold|reserve this copy|place a hold|please hold this for me|can you reserve it|renew it|can i reserve a copy|how can i put it on hold|hold it|can i reserve it|reserve the book for me|can i place a reservation|check it out for me|reserve it|put it on hold'),
 'hours':variants('are they still open|is it open now|are they open today|when do they close|what are the hours|what time does it close|opening times|are they open on sunday|when does it open|are any open late|can i go tonight|is the library open|what are their hours|what are the library hours'),
 'help':variants('help|hi|hello|how can you help|how do i use the app|what do you do|what can i ask|what can you do|how does this work|what can i search for|i need some help|hey cat|how can i use this|how do you work')
}
texts=[];tagged=[]
def words(s):return re.findall("[a-z0-9]+",s.lower())
# Only context words are in the token vocabulary. Unknown book and author names
# share an embedding, so titles unseen during training can be copied verbatim.
lex=set(words(' '.join(pre+post+sum(choices.values(),[])+['by an of to a the and are us it you on from for this that how when where what love day between as no there all time life big his their old'])))
titles=variants('the @ of @|@|@ @|@ and @|the @|@ @ @|the @ @|the @ of @ @|@ @ @ @|@ of the @|@ @: @ @|a @ @|@ in the @|@ of @|@ on the @|@ to @|all the @ we @ @|the @ @ of @|how to @|the @ of @ @ @|@ @ and the @ @|a @ of @ and @|a @ in @|@ is @|to @ a @|it|you|where the @ @|the @ by the @|the @ of @ in the @|@ for @|@ @ of @|@ the @|the @ and the @')
def add(tokens,labels,kind):
 texts.append((' '.join(tokens),kind))
 tagged.append((tokens,labels))
for _ in range(3500):
 a=words(rng.choice(pre)); b=words(rng.choice(titles).replace('@','zz')); c=words(rng.choice(post))
 author=rng.choice([[],[],[],['by','zz','zz'],['by','zz','zz','zz'],['by','zz']])
 add(a+b+author+c,[0]*len(a)+[1]*len(b)+([0]+[2]*(len(author)-1) if author else [])+[0]*len(c),'book')
for kind,examples in choices.items():
 for s in examples:
  for prefix in ['','ok','please','can you','could you','just','now','actually']:
   t=words(prefix+' '+s+' '+rng.choice(['','','','please','today','for me']))
   add(t,[0]*len(t),kind)
def net(x,y,n):
 m=MLPClassifier(hidden_layer_sizes=(n,),activation='relu',batch_size=256,alpha=.01,learning_rate_init=.012,max_iter=55,random_state=104,early_stopping=True,n_iter_no_change=5).fit(x,y)
 def pack(a):
  scale=np.abs(a).max()/127
  return [round(float(scale),8),base64.b64encode(np.rint(a/scale).astype('int8').tobytes()).decode()]
 return [pack(np.vstack([w,b])) for w,b in zip(m.coefs_,m.intercepts_)]
v=CountVectorizer(binary=True,ngram_range=(1,2),min_df=4,token_pattern=r'[a-z0-9]+')
y=[t[1] for t in texts];labs=sorted(set(y))
def mask(t):return ' '.join(x if x in lex else 'zz' for x in t)
X=v.fit_transform([mask(words(t[0])) for t in texts]);intent=net(X,[labs.index(y0) for y0 in y],16)
samples=[];tags=[]
for t,l in tagged:
 a=['bos']*2+mask(t).split()+['eos']*2
 for i,k in enumerate(l):
  samples.append(' '.join(str(j)+a[i+j] for j in range(5)));tags.append(k)
wv=CountVectorizer(binary=True,token_pattern=r'[a-z0-9]+')
W=wv.fit_transform(samples);slots=net(W,tags,18)
d=dict(lex=sorted(lex),labels=labs,intent=intent,slots=slots,iv=v.get_feature_names_out().tolist(),sv=wv.get_feature_names_out().tolist())
Path('public/cat-find/english.json').write_text(json.dumps(d,separators=(',',':')))
