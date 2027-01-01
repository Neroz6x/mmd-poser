import bpy, os
KEEP_FACE = ['まばたき','笑い','あ','vrc_blink','Eye_Happy_L','Eye_Happy_R',
 'Mouth_Smail_L','Mouth_Smail_R','Mouth_Big','Mouth_ω','Brow_Up_L','Brow_Up_R',
 'Brow_Down_L','Brow_Down_R','Option_Cheek1','にこり','困る','怒り','ウィンク','ウィンク右']
for o in list(bpy.data.objects):
    if o.type != 'MESH':
        continue
    if o.data.shape_keys:
        if o.name == 'Face':
            kb = o.data.shape_keys.key_blocks
            for k in list(kb)[1:]:
                if k.name not in KEEP_FACE:
                    o.shape_key_remove(k)
            for k in o.data.shape_keys.key_blocks[1:]:
                k.value = 0.0
            print('Face keys kept:', [k.name for k in o.data.shape_keys.key_blocks])
        else:
            # Keep only the breast-size morph so the app can default to a
            # large chest and offer an Ukuran dada slider; body, cloth and
            # skirt all carry Breasts_L and must stay in sync.
            kb = o.data.shape_keys.key_blocks
            for k in list(kb)[1:]:
                if k.name != 'Breasts_L':
                    o.shape_key_remove(k)
            for k in o.data.shape_keys.key_blocks[1:]:
                k.value = 0.0
            print(o.name, 'keys kept:', [k.name for k in o.data.shape_keys.key_blocks])
    print(o.name, 'mods', [(m.name,m.type) for m in o.modifiers], 'hide', o.hide_get())
# texture downscale: face/body 1024, others 512
for im in bpy.data.images:
    if im.name.startswith(('Face','Body')):
        im.scale(1024,1024)
    else:
        im.scale(512,512)
    print('image', im.name, im.size[:])
# ensure rest/T pose, no pose transforms
arm = [o for o in bpy.data.objects if o.type=='ARMATURE'][0]
for pb in arm.pose.bones:
    pb.location = (0,0,0); pb.rotation_quaternion = (1,0,0,0); pb.scale = (1,1,1)
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web', 'sick.glb')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_yup=True,
    export_apply=False, export_animations=False, export_skins=True,
    export_morph=True, export_morph_normal=False, export_image_format='AUTO',
    export_jpeg_quality=88)
print('EXPORTED', out, os.path.getsize(out))
