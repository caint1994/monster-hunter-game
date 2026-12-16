"""Build silent beta promotional media using only approved Scanborn artwork.
Run from the repository root with Python Pillow and ffmpeg installed."""
from pathlib import Path
import math
import subprocess
import tempfile
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "beta"
ART = ROOT / "artwork"
OUT.mkdir(parents=True, exist_ok=True)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
W, H = 1200, 630

def backdrop():
    im = Image.new("RGB", (W,H))
    px = im.load()
    for y in range(H):
        for x in range(W):
            f = math.exp(-((x-880)**2/280000+(y-320)**2/120000))
            g = math.exp(-((x-200)**2/180000+(y-520)**2/120000))
            px[x,y] = (int(8+19*f+12*g),int(17+48*f+17*g),int(31+49*f+19*g))
    im = im.convert("RGBA")
    d = ImageDraw.Draw(im,"RGBA")
    for radius in (131,185,225,273):
        d.ellipse((865-radius,307-radius,865+radius,307+radius),outline=(93,221,219,36),width=2)
    for i in range(7):
        x=620+i*81
        d.line((x,0,x-330,H),fill=(152,201,217,13),width=1)
    return im

def creature(im,name,box,mirror=False):
    a=Image.open(ART/"roster-v2"/(name+".webp")).convert("RGBA")
    a=a.crop(a.getbbox()); a.thumbnail(box[2:]); 
    if mirror: a=a.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    x,y=box[0]+(box[2]-a.width)//2,box[1]+(box[3]-a.height)//2
    shadow=Image.new("RGBA",im.size); sd=ImageDraw.Draw(shadow)
    sd.ellipse((x+12,y+a.height-40,x+a.width-12,y+a.height+6),fill=(0,0,0,155))
    im.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(14)))
    im.alpha_composite(a,(x,y))

def title(im,headline,sub,kicker):
    dr=ImageDraw.Draw(im)
    wordmark=Image.open(ART/"scanborn-wordmark.webp").convert("RGBA");wordmark.thumbnail((335,65))
    im.alpha_composite(wordmark,(54,45))
    dr.text((56,172),kicker,font=ImageFont.truetype(FONT,18),fill="#91f5df")
    y=222
    for line in headline:
        dr.text((51,y),line,font=ImageFont.truetype(FONT,56),fill="#eff9f9")
        y += 68
    for line in sub:
        dr.text((56,y+17),line,font=ImageFont.truetype(REG,25),fill="#b5d1da");y+=32
    dr.line((56,567,1140,567),fill="#48616d",width=2)
    dr.text((56,583),"SCANBORN  /  DISCOVER THE UNSEEN",font=ImageFont.truetype(FONT,17),fill="#96b2ba")

scenes=[
 (["Discover","the unseen."],["Every barcode hides","a new possibility."],"BROWSER BETA", [("Infernodrake",(650,61,515,505)),("Emberfang",(480,208,450,336))]),
 (["Scan everyday","barcodes."],["Find creatures in the","world around you."],"THE RIFT SCANNER",[("Prismwing",(644,65,510,490))]),
 (["Collect 52","unique species."],["Build your squad across","13 elemental types."],"DISCOVER & COLLECT",[("Tideclaw",(590,135,305,390)),("Thundermaw",(810,60,365,490))]),
 (["Build your team.","Enter the arena."],["Turn-based battles.","Play in your browser."],"START YOUR HUNT",[("Abyssalord",(675,50,480,500)),("Emberfang",(610,240,340,300))])
]
with tempfile.TemporaryDirectory() as tmp:
    paths=[]
    for i,(head,sub,kicker,creatures) in enumerate(scenes):
        canvas=backdrop()
        for name,box in creatures: creature(canvas,name,box)
        if i==0: canvas.crop((440,0,1200,590)).convert("RGB").save(OUT/"hero.webp", quality=84,method=6)
        title(canvas,head,sub,kicker)
        if i==0: canvas.convert("RGB").save(OUT/"cover.jpg", quality=86,optimize=True)
        path=Path(tmp)/f"scene{i}.png"
        canvas.convert("RGB").resize((960,504),Image.Resampling.LANCZOS).save(path)
        paths.append(path)
    # The static text has been authored as a visual-only silent trailer.
    listfile=Path(tmp)/"scenes.txt"
    listfile.write_text("".join(f"file '{path}'\nduration 3.5\n" for path in paths)+f"file '{paths[-1]}'\n")
    subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-f","concat","-safe","0","-i",str(listfile),"-vf","pad=960:540:0:18:color=0x08111f,format=yuv420p","-r","24","-t","14","-c:v","libx264","-preset","slow","-crf","27","-movflags","+faststart","-an",str(OUT/"trailer.mp4")],check=True)
