const multer = require("multer");
const sharp = require("sharp");
const fs = require("node:fs/promises");
const path = require("node:path");
const { randomUUID } = require("node:crypto");

// Always decode and rewrite public images. Never use a client filename or retain EXIF.
module.exports = function images(folder) {
  const upload = multer({limits:{files:1,fileSize:3*1024*1024,fields:20,fieldSize:512*1024}});
  function wrap(parse) {
    return (req,res,next) => parse(req,res,async err=>{
      if (err) return next(err);
      const file = req.file || req.files?.blog_img?.[0];
      if (!file) return next();
      let bytes;
      try {
        const image=sharp(file.buffer,{limitInputPixels:16000000,failOn:"error"});
        const {format,pages}=await image.metadata();
        if (!["jpeg","png","webp"].includes(format)||pages>1) throw Error();
        bytes=await image.rotate().resize({width:2000,height:2000,fit:"inside",withoutEnlargement:true}).webp({quality:85}).toBuffer();
      } catch {
        return res.status(400).json({message:"Select a valid JPEG, PNG or WebP image up to 16 megapixels"});
      }
      try {
        const dir=path.join(__dirname,"../uploads",folder);
        await fs.mkdir(dir,{recursive:true});
        file.filename=randomUUID()+".webp";
        file.path="uploads/"+folder+"/"+file.filename;
        const dest=path.join(dir,file.filename);
        await fs.writeFile(dest,bytes,{flag:"wx"});
        res.once("finish",()=>{ if(res.statusCode>=400) fs.unlink(dest).catch(()=>{}); });
        next();
      } catch(e) { next(e); }
    });
  }
  return { single:name=>wrap(upload.single(name)),fields:fields=>wrap(upload.fields(fields)) };
};
