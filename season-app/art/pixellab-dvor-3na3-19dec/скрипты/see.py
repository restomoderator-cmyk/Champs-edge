import sys
from PIL import Image
def sheet(files, out, cols=8, k=3, bg=(40,44,70)):
    ims=[Image.open(f).convert('RGBA') for f in files]
    w=max(i.width for i in ims); h=max(i.height for i in ims); rows=(len(ims)+cols-1)//cols
    S=Image.new('RGB',(cols*(w*k+4),rows*(h*k+4)),bg)
    for n,i in enumerate(ims):
        i=i.resize((i.width*k,i.height*k),Image.NEAREST); S.paste(i,((n%cols)*(w*k+4)+2,(n//cols)*(h*k+4)+2),i)
    S.save(out)
if __name__=='__main__': sheet(sys.argv[3:], sys.argv[1], int(sys.argv[2]))
