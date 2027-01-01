import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendResponse } from '../../utils/ApiResponse.js';
import { settingsService } from './settings.service.js';

export const getSettings = asyncHandler(async (req, res) => {
    const settings = await settingsService.get();
    sendResponse(res, 200, { settings }, 'Settings fetched');
});

// What an unauthenticated shopper may see (see settingsService.getPublic).
export const getPublicSettings = asyncHandler(async (req, res) => {
    const settings = await settingsService.getPublic();
    sendResponse(res, 200, { settings }, 'Settings fetched');
});

export const updateSettings = asyncHandler(async (req, res) => {
    const settings = await settingsService.update(req.body);
    sendResponse(res, 200, { settings }, 'Settings updated');
});
