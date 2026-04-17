import express from 'express';
import multer from 'multer';
import sharp from 'sharp';
import { supabase } from '../services/supabase.js';

const router = express.Router();
// Multer configured to use memory storage
const upload = multer({ storage: multer.memoryStorage() });

router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { userId = '00000000-0000-0000-0000-000000000001', context = '' } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    // Compress the image with Sharp to reduce size
    const compressedImageBuffer = await sharp(req.file.buffer)
      .resize({ width: 800, withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toBuffer();

    // Create a unique filename
    const filename = `${userId}/${Date.now()}.jpg`;

    // Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('user-images')
      .upload(filename, compressedImageBuffer, {
        contentType: 'image/jpeg',
        upsert: false
      });

    if (uploadError) throw uploadError;

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from('user-images')
      .getPublicUrl(filename);
      
    // Save image metadata in DB
    const { data: dbImage, error: dbError } = await supabase
      .from('images')
      .insert({
        user_id: userId,
        url: publicUrlData.publicUrl,
        context: context
      })
      .select()
      .single();

    if (dbError) throw dbError;

    res.json(dbImage);

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload image' });
  }
});

export default router;
