import { z } from 'zod';

export const ContentVersionSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}(?:\.\d+)?$/, 'Content version phải có dạng YYYY-MM-DD[.n]');

export const RealmSchema = z.object({
  id: z
    .string()
    .min(1)
    .regex(/^[a-z0-9_]+$/, 'Realm id chỉ dùng chữ thường, số và dấu gạch dưới'),
  name: z.string().min(1),
  order: z.number().int().nonnegative(),
  description: z.string().optional()
});

export const ContentBundleSchema = z
  .object({
    version: ContentVersionSchema,
    realms: z.array(RealmSchema).min(1)
  })
  .superRefine((bundle, context) => {
    const ids = new Set<string>();
    const orders = new Set<number>();

    bundle.realms.forEach((realm, index) => {
      if (ids.has(realm.id)) {
        context.addIssue({
          code: 'custom',
          message: `Trùng realm id: ${realm.id}`,
          path: ['realms', index, 'id']
        });
      }
      ids.add(realm.id);

      if (orders.has(realm.order)) {
        context.addIssue({
          code: 'custom',
          message: `Trùng thứ tự cảnh giới: ${realm.order}`,
          path: ['realms', index, 'order']
        });
      }
      orders.add(realm.order);
    });
  });

export type Realm = z.infer<typeof RealmSchema>;
export type ContentBundle = z.infer<typeof ContentBundleSchema>;

export * from './data/balance.js';
export * from './data/body.js';
export * from './data/character.js';
export * from './data/roots.js';
export * from './quality.js';
export * from './roots.js';

export function parseContentBundle(input: unknown): ContentBundle {
  return ContentBundleSchema.parse(input);
}
