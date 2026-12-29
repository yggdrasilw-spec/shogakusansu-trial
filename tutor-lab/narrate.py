"""Rebuild only the authored lecture lines. No learner input and no network.
pyopenjtalk-plus 0.4.1.post11 (Mei, CC BY 3.0) and lameenc 1.9.0.
"""
from pathlib import Path
import json,re,sys
import numpy as np
import pyopenjtalk as tts
import lameenc

here=Path(__file__).resolve().parent
dest=here.parent/'docs'/'tutor-lab'/'voice'
dest.mkdir(exist_ok=True)
number='れい いち に さん よん ご ろく なな はち きゅう じゅう じゅういち じゅうに'.split()
def read(text):
    if text.startswith(('あ は ','い は ')):
        text=text[0]+'の いれものは、'+text[4:]
    for src,spoken in [
        ('1ぱい','いっぱい'),('2はい','にはい'),('3ばい','さんばい'),
        ('1まい','いちまい'),('2日','ふつか'),('3日','みっか'),('0も','ぜろも'),('0の','ぜろの'),
        ('月から','げつようびから'),('火へ','かようびへ'),('水へ','すいようびへ'),('記録なし','きろくがないよ'),
        ('3さら','さんさら'),('4さら','よんさら'),('2さら','ふたさら'),
        ('14ほん','じゅうよんほん'),('17ほん','じゅうななほん'),('10ぽん','じゅっぽん'),
        ('1たば','ひとたば'),('1くみ','ひとくみ'),('1人','ひとり'),('2人','ふたり'),('3人','さんにん'),
        ('同じ','おなじ'),('帯1本','おびいっぽん'),('帯','おび'),('1つ','ひとつ'),('2つ','ふたつ'),('4つ','よっつ'),('5つ','いつつ'),
        ('12こ','じゅうにこ'),('1こ','いっこ'),('6こ','ろっこ'),('8こ','はっこ'),('10こ','じゅっこ'),
        ('10分の','じゅうぶんの'),('分の','ぶんの'),('1ます','ひとます'),('10ます','じゅうます'),
        ('下の','したの'),('下は','したは'),('下で','したで'),('下を','したを'),('下も','したも'),
        ('上の','うえの'),('上と','うえと'),('上も','うえも'),('空いた','あいた'),('言った','いった'),
        ('足した','たした'),('足す','たす'),('足して','たして'),('なし','梨'),('「','、'),('」','、')
    ]:text=text.replace(src,spoken)
    return re.sub(r'\d+',lambda m:number[int(m[0])],text).replace(' ','')
ami=set(json.loads((here/"division-ami.json").read_text(encoding="utf8")))
for text,stem in json.loads((here/'lecture-lines.json').read_text(encoding='utf8')).items():
    filename=dest/(stem+'.mp3')
    if '--missing' in sys.argv and filename.exists(): continue
    if '--labels' in sys.argv and not text.startswith(('あ は ','い は ')): continue
    audio,sr=tts.tts(read(text),speed=.96 if text in ami else .92,half_tone=1.6 if text in ami else -1.5)
    peak=np.abs(audio).max()
    assert peak>100 and len(audio)>sr*.25
    active=np.where(abs(audio)>peak*.005)[0]
    audio=audio[max(0,active[0]-int(sr*.13)):active[-1]+int(sr*.23)]
    pcm=(audio*(26000/peak)).astype('<i2')
    enc=lameenc.Encoder()
    enc.set_channels(1)
    enc.set_in_sample_rate(sr)
    enc.set_bit_rate(64)
    enc.set_quality(2)
    filename.write_bytes(enc.encode(pcm.tobytes())+enc.flush())
    print(stem,round(len(pcm)/sr,2),read(text),tts.g2p(read(text),kana=True))
