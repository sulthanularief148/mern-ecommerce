import { Router } from 'express';
import cors from 'cors';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendResponse } from '../../utils/ApiResponse.js';
import { productService } from '../product/product.service.js';
import { bannerRepository } from '../banner/banner.repository.js';
import { collectionService } from '../collection/collection.service.js';
import { settingsService } from '../settings/settings.service.js';

const router = Router();

// Everything the store needs to draw its first screen, in one request. The
// store used to make six at once, and on Vercel each one could start its own
// server and database connection, which is what caused the timeouts.
//
// The answer is the same for every visitor, so Vercel's network may keep it
// for a few seconds and answer without waking the server. It is mounted
// before the site-wide CORS rules because a shared copy must carry an
// Access-Control-Allow-Origin that suits every caller.
router.get('/', cors({ origin: '*' }), asyncHandler(async (req, res) => {
    const { products } = await productService.list({});
    const banners = await bannerRepository.findActive();
    const collections = await collectionService.listActive();
    const settings = await settingsService.getPublic();

    res.set('Cache-Control', 'public, max-age=0, s-maxage=15, stale-while-revalidate=60');
    sendResponse(res, 200, { products, banners, collections, settings }, 'Storefront fetched');
}));

export default router;
