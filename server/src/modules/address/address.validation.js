import { z } from 'zod';

const text = (max, label) => z.string().trim().min(1, `${label} is required`).max(max);

const base = z.object({
    label: z.string().trim().min(1).max(40),
    firstName: text(80, 'First name'),
    lastName: text(80, 'Last name'),
    phone: z.string().trim().min(5, 'Phone number is too short').max(20),
    street: text(300, 'Street address'),
    city: text(100, 'City'),
    state: text(100, 'State'),
    zipcode: text(12, 'PIN code'),
    country: text(80, 'Country'),
    isDefault: z.boolean(),
});

export const createAddressSchema = base.partial({ label: true, country: true, isDefault: true });
export const updateAddressSchema = base.partial();
