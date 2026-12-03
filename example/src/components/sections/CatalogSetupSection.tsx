import {
  renderClient as command,
  type DeleteCatalogRecordParams,
  type GetCatalogRecordsParams,
  type SaveCatalogRecordParams,
} from '@final-commerce/command-frame';
import { jsonCommand } from './jsonCommand';
import { JsonCommandList } from './JsonCommandList';

interface CatalogSetupSectionProps {
  isInIframe: boolean;
}

const save = (key: string, title: string, description: string, sample: SaveCatalogRecordParams) =>
  jsonCommand<SaveCatalogRecordParams>({ key, title, description, sample, call: command.saveCatalogRecord });

// One save, one delete and one read for every kind of catalog record. Leave `id` out to create; send it to
// change only the fields given. Money is integer minor units. Replace the ids before running.
const COMMANDS = [
  jsonCommand<GetCatalogRecordsParams>({
    key: 'getCatalogRecords',
    title: 'Get Catalog Records',
    description:
      'Lists one type: unit, unitFamily, modifier, bookingRuleSet, bookingResource or attribute. Units and families include the ones that ship with the platform. Categories are read with Get Categories.',
    sample: { type: 'unit' },
    call: command.getCatalogRecords,
  }),
  save('saveCatalogRecord.unitFamily', 'Save: unit family', 'Creates a family with the unit its stock is counted in.', {
    type: 'unitFamily',
    fields: { name: 'Wine', base: { name: 'Glass', abbreviation: 'gl' } },
  }),
  save(
    'saveCatalogRecord.unit',
    'Save: unit',
    'Adds a unit to a family. ratioToBase is how many base units it holds; precision is how many decimals a quantity may have.',
    {
      type: 'unit',
      fields: { familyId: 'FAMILY_ID', name: 'Bottle', abbreviation: 'btl', ratioToBase: 5, precision: 0 },
    },
  ),
  save(
    'saveCatalogRecord.modifier',
    'Save: modifier',
    'A question asked when a product is sold, with its choices and the categories that ask it. selectionType and allowQuantity cannot change later.',
    {
      type: 'modifier',
      fields: {
        name: 'Milk',
        selectionType: 'single',
        choices: [
          { name: 'Whole', price: 0, isDefault: true },
          { name: 'Oat', price: 75 },
        ],
        categories: [{ categoryId: 'CATEGORY_ID', required: true }],
      },
    },
  ),
  save(
    'saveCatalogRecord.bookingRuleSet',
    'Save: booking rule set',
    'How booking products are booked: here, hour-long slots Monday to Friday, 9:00 to 17:00. Needs the business time zone set.',
    {
      type: 'bookingRuleSet',
      fields: {
        name: 'One hour',
        ratePeriod: 'slot',
        timeSlots: {
          length: { count: 1, unit: 'hour' },
          weeklyHours: [1, 2, 3, 4, 5].map((weekday) => ({ weekday, openMinute: 540, closeMinute: 1020 })),
        },
        slot: {},
        window: {},
        availability: {},
      },
    },
  ),
  save(
    'saveCatalogRecord.bookingResource',
    'Save: booking resource',
    'A person, room or thing that can be booked, and the outlets it works at (none = every outlet).',
    {
      type: 'bookingResource',
      fields: { kind: 'staff', name: 'Sam', outlets: [{ outletId: 'OUTLET_ID' }] },
    },
  ),
  save('saveCatalogRecord.category', 'Save: category', 'Creates a category. parentId nests it under another one.', {
    type: 'category',
    fields: { name: 'Hot Drinks', description: 'Coffee, tea and chocolate', menuOrder: 1 },
  }),
  save('saveCatalogRecord.attribute', 'Save: attribute', 'An option such as Size, with its values in order.', {
    type: 'attribute',
    fields: {
      optionName: 'Size',
      options: [
        { name: 'S', order: 0 },
        { name: 'M', order: 1 },
        { name: 'L', order: 2 },
      ],
    },
  }),
  save('saveCatalogRecord.edit', 'Save: edit', 'With an id, only the fields sent change.', {
    type: 'category',
    id: 'CATEGORY_ID',
    fields: { name: 'Hot Drinks and Soups' },
  }),
  jsonCommand<DeleteCatalogRecordParams>({
    key: 'deleteCatalogRecord',
    title: 'Delete Catalog Record',
    description:
      'Deletes one record. Refused while something still uses it, e.g. a rule set still used by products (send replacementId to move them first).',
    sample: { type: 'modifier', id: 'MODIFIER_ID' },
    call: command.deleteCatalogRecord,
  }),
];

export function CatalogSetupSection({ isInIframe }: CatalogSetupSectionProps) {
  return <JsonCommandList isInIframe={isInIframe} commands={COMMANDS} />;
}
