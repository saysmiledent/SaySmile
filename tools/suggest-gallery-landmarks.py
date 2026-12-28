#!/usr/bin/env python3
"""Local suggestions only; never edits photos, uploads them, or marks them reviewed.
Requires opencv-python-headless, numpy, Pillow. Use same aspect ratio as site case.
"""
import argparse,json,math,sys
import cv2,numpy as np
from PIL import Image,ImageOps

def cover(path,width,height):
    with Image.open(path) as im:
        im=ImageOps.exif_transpose(im).convert("RGB")
        im=ImageOps.fit(im,(width,height),method=Image.Resampling.LANCZOS)
        return cv2.cvtColor(np.asarray(im),cv2.COLOR_RGB2GRAY)

def suggest(before,after,ratio):
    ar=float(ratio.split('/')[0])/float(ratio.split('/')[1])
    width=1000; height=round(width/ar)
    a=cover(before,width,height);b=cover(after,width,height)
    clahe=cv2.createCLAHE(clipLimit=2.0,tileGridSize=(8,8))
    sift=cv2.SIFT_create(nfeatures=3000,contrastThreshold=.015)
    ka,da=sift.detectAndCompute(clahe.apply(a),None);kb,db=sift.detectAndCompute(clahe.apply(b),None)
    if da is None or db is None or len(da)<10 or len(db)<10:return {"ok":False,"reason":"insufficient-features"}
    matcher=cv2.BFMatcher(cv2.NORM_L2)
    def ratio_matches(x,y):
        return {m.queryIdx:m.trainIdx for group in matcher.knnMatch(x,y,k=2) if len(group)==2 for m,n in [group] if m.distance<.74*n.distance}
    ab=ratio_matches(da,db);ba=ratio_matches(db,da)
    matches=[(i,j) for i,j in ab.items() if ba.get(j)==i]
    if len(matches)<10:return {"ok":False,"reason":"insufficient-mutual-matches","matches":len(matches)}
    ap=np.array([ka[i].pt for i,j in matches],np.float32);bp=np.array([kb[j].pt for i,j in matches],np.float32)
    matrix,mask=cv2.estimateAffinePartial2D(bp,ap,method=cv2.RANSAC,ransacReprojThreshold=4.0,maxIters=5000,confidence=.999,refineIters=30)
    if matrix is None:return {"ok":False,"reason":"no-similarity"}
    ix=np.flatnonzero(mask.flatten());diag=math.hypot(width,height)
    if len(ix)<10 or len(ix)/len(matches)<.30:return {"ok":False,"reason":"weak-consensus","matches":len(matches),"inliers":len(ix)}
    errors=np.linalg.norm(cv2.transform(bp[None],matrix)[0]-ap,axis=1)
    # Choose widely spread actual inlier pairs. Exclude feature points close to frame edges.
    cand=[i for i in ix if errors[i]<=3.0 and all(.08<x<.92 for x in (ap[i,0]/width,ap[i,1]/height,bp[i,0]/width,bp[i,1]/height))]
    if len(cand)<3:return {"ok":False,"reason":"insufficient-interior-points"}
    # Farthest pair, then maximize area of triangle, then coverage.
    i,j=max(((i,j) for i in cand for j in cand if i<j),key=lambda p:np.linalg.norm(ap[p[0]]-ap[p[1]]))
    k=max((k for k in cand if k not in (i,j)),key=lambda k:abs(np.linalg.det(np.stack([ap[j]-ap[i],ap[k]-ap[i]]))))
    chose=[i,j,k]
    for _ in range(5):
        rem=[i for i in cand if i not in chose]
        if not rem:break
        q=max(rem,key=lambda q:min(np.linalg.norm(ap[q]-ap[i]) for i in chose))
        if min(np.linalg.norm(ap[q]-ap[i]) for i in chose)<.055*diag:break
        chose.append(q)
    def pt(p):return [[round(float(p[i,0])/width,6),round(float(p[i,1])/height,6)] for i in chose]
    return {"ok":True,"reviewed":False,"ratio":ratio,"before":pt(ap),"after":pt(bp),"matches":len(matches),"inliers":len(ix),"ransacRmsPx":round(float(np.sqrt(np.mean(errors[ix]**2))),3),"warning":"Automatic candidates only. Confirm visually on stable, untreated landmarks; do not mark reviewed based on this score alone."}

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("before");p.add_argument("after");p.add_argument("--ratio",default="3/2");a=p.parse_args()
    print(json.dumps(suggest(a.before,a.after,a.ratio),indent=2))
