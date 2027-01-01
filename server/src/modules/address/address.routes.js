import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendResponse } from '../../utils/ApiResponse.js';
import { validateBody } from '../../middlewares/validate.middleware.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { addressService } from './address.service.js';
import { createAddressSchema, updateAddressSchema } from './address.validation.js';

const router = Router();

router.use(requireAuth);

router.get('/', asyncHandler(async (req, res) => {
    sendResponse(res, 200, { addresses: await addressService.list(req.user.id) }, 'Addresses fetched');
}));

router.post('/', validateBody(createAddressSchema), asyncHandler(async (req, res) => {
    sendResponse(res, 201, { address: await addressService.create(req.user.id, req.body) }, 'Address saved');
}));

router.patch('/:id', validateBody(updateAddressSchema), asyncHandler(async (req, res) => {
    sendResponse(res, 200, { address: await addressService.update(req.user.id, req.params.id, req.body) }, 'Address updated');
}));

router.delete('/:id', asyncHandler(async (req, res) => {
    await addressService.remove(req.user.id, req.params.id);
    sendResponse(res, 200, null, 'Address removed');
}));

export default router;
