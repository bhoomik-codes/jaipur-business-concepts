"""Package Blender output: merge all moving objects into one looping glTF animation and gzip.
Invoke after build-machinery.py; models contain no camera/light/plinth geometry.
"""
import gzip, json, struct, sys
from pathlib import Path
root=Path(sys.argv[1] if len(sys.argv)>1 else 'assets/machinery')
for p in root.glob('*.glb'):
 raw=p.read_bytes();magic,version,total=struct.unpack_from('<4sII',raw,0)
 assert magic==b'glTF' and version==2 and total==len(raw)
 json_len,kind=struct.unpack_from('<I4s',raw,12);assert kind==b'JSON'
 meta=json.loads(raw[20:20+json_len]);remainder=raw[20+json_len:]
 channels=[];samplers=[]
 for animation in meta.get('animations',[]):
  offset=len(samplers);samplers.extend(animation['samplers'])
  channels.extend({**c,'sampler':c['sampler']+offset} for c in animation['channels'])
 assert channels and len(channels)>10
 meta['animations']=[{'name':'Working cycle','samplers':samplers,'channels':channels}]
 j=json.dumps(meta,separators=(',',':'),ensure_ascii=False).encode();j+=b' '*(4-len(j)%4 if len(j)%4 else 0)
 data=struct.pack('<4sII',b'glTF',2,20+len(j)+len(remainder))+struct.pack('<I4s',len(j),b'JSON')+j+remainder
 p.with_suffix('.glb.gz').write_bytes(gzip.compress(data,compresslevel=9,mtime=0))
 p.unlink()
 print(p.name,len(data),'channels',len(channels),'gzip',p.with_suffix('.glb.gz').stat().st_size)
