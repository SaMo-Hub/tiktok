import sys
from PIL import Image
im=Image.open(sys.argv[1]);rows=int(sys.argv[2]);h=im.size[1]//rows;per=int(sys.argv[3])
for i in range((rows+per-1)//per):
    im.crop((0,i*per*h,im.size[0],min(rows,(i+1)*per)*h)).save(sys.argv[1].replace('.jpg',f'-{i}.jpg'),quality=82)
