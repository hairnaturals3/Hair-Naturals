const express = require('express');
const router  = express.Router();
const { v4: uuidv4 } = require('uuid');
const { find, findById, insert, updateById, deleteById, readAll } = require('../utils/db');
const { protect, adminOnly } = require('../middleware/auth');

// ── GET /api/products ──
router.get('/', async (req, res) => {
  try {
    const { category, featured, search } = req.query;
    let products = await readAll('products');

    if (category && category !== 'all')
      products = products.filter(p => p.category === category);
    if (featured === 'true')
      products = products.filter(p => p.isFeatured);
    if (search)
      products = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

    // Sort newest first
    products = products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({ success: true, count: products.length, products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/products/:id ──
router.get('/:id', async (req, res) => {
  try {
    const product = await findById('products', req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST /api/products/:id/reviews — protected ──
router.post('/:id/reviews', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || !comment)
      return res.status(400).json({ success: false, message: 'Rating and comment are required' });

    const product = await findById('products', req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    const alreadyReviewed = (product.reviews || []).find(r => r.userId === req.user._id);
    if (alreadyReviewed)
      return res.status(400).json({ success: false, message: 'You have already reviewed this product' });

    const review = {
      _id:       uuidv4(),
      userId:    req.user._id,
      name:      req.user.name,
      rating:    Number(rating),
      comment,
      createdAt: new Date().toISOString(),
    };

    const updatedReviews = [...(product.reviews || []), review];
    const avgRating = updatedReviews.reduce((a, r) => a + r.rating, 0) / updatedReviews.length;

    await updateById('products', req.params.id, {
      reviews:    updatedReviews,
      rating:     Math.round(avgRating * 10) / 10,
      numReviews: updatedReviews.length,
    });

    res.status(201).json({ success: true, message: 'Review added successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── Image gallery validation ──
// Products may carry up to MAX_PRODUCT_IMAGES photos. Each entry is either an
// http(s) URL or a base64 data URI. Storing them inline on the product's
// JSONB row (rather than relying on disk paths) means they live in
// PostgreSQL/Neon itself, so they survive server restarts, refreshes, and
// redeployments — there's no separate file to lose.
const MAX_PRODUCT_IMAGES = 3;
const MAX_IMAGE_DATA_URI_LENGTH = 8 * 1024 * 1024; // ~6MB decoded, generous ceiling per image

const validateImages = (images) => {
  if (images === undefined) return null; // field not being updated, OK
  if (!Array.isArray(images)) return 'images must be an array';
  if (images.length > MAX_PRODUCT_IMAGES) return `images cannot contain more than ${MAX_PRODUCT_IMAGES} entries`;
  for (const img of images) {
    if (typeof img !== 'string' || !img.trim()) return 'each image must be a non-empty string';
    const isDataUri = img.startsWith('data:image/');
    const isUrl = /^https?:\/\//.test(img);
    const isUploadPath = img.startsWith('/uploads/');
    if (!isDataUri && !isUrl && !isUploadPath) return 'each image must be a data URI, an http(s) URL, or an /uploads path';
    if (img.length > MAX_IMAGE_DATA_URI_LENGTH) return 'one of the images is too large';
  }
  return null;
};

// ── POST /api/products — admin only ──
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const imagesError = validateImages(req.body.images);
    if (imagesError) return res.status(400).json({ success: false, message: imagesError });

    const product = await insert('products', { _id: uuidv4(), reviews: [], rating: 0, numReviews: 0, images: [], ...req.body });
    res.status(201).json({ success: true, product });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ── PUT /api/products/:id — admin only ──
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const imagesError = validateImages(req.body.images);
    if (imagesError) return res.status(400).json({ success: false, message: imagesError });

    const updated = await updateById('products', req.params.id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, product: updated });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ── DELETE /api/products/:id — admin only ──
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const deleted = await deleteById('products', req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
