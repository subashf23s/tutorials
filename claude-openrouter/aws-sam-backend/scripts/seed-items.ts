import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb'
import {
  pkItem,
  skItem,
  gs1pkCatalog,
} from '../src/lib/dynamodb'

const TABLE_NAME_ENV = process.env.BACKEND_TABLE_NAME
if (!TABLE_NAME_ENV) {
  console.error('Set BACKEND_TABLE_NAME (output of `sam deploy`)')
  process.exit(1)
}

const items = [
  {
    itemId: 'item_1',
    name: 'Wireless Mouse',
    description: 'Quiet 2.4GHz wireless mouse, USB receiver',
    price: 799,
    currency: 'INR',
    stock: 50,
    category: 'Electronics',
    imageUrl: '',
  },
  {
    itemId: 'item_2',
    name: 'Mechanical Keyboard',
    description: 'Hot-swappable mechanical keyboard with blue switches',
    price: 4999,
    currency: 'INR',
    stock: 20,
    category: 'Electronics',
    imageUrl: '',
  },
  {
    itemId: 'item_3',
    name: 'USB-C Hub',
    description: '7-in-1 USB-C hub: HDMI, USB-A, SD, PD charging',
    price: 1299,
    currency: 'INR',
    stock: 30,
    category: 'Electronics',
    imageUrl: '',
  },
  {
    itemId: 'item_4',
    name: 'Notebook Set',
    description: 'Dotted notebook (3-pack), 160gsm paper',
    price: 199,
    currency: 'INR',
    stock: 100,
    category: 'Stationery',
    imageUrl: '',
  },
  {
    itemId: 'item_5',
    name: 'Desk Lamp',
    description: 'LED desk lamp with touch dimming',
    price: 1499,
    currency: 'INR',
    stock: 15,
    category: 'Home',
    imageUrl: '',
  },
]

const now = new Date().toISOString()
const client = DynamoDBDocumentClient.from(new DynamoDBClient({}))

for (const item of items) {
  await client.send(
    new PutCommand({
      TableName: TABLE_NAME_ENV,
      Item: {
        ...item,
        pk: pkItem(item.itemId),
        sk: skItem,
        entity: 'ITEM',
        gs1pk: gs1pkCatalog,
        gs1sk: item.itemId,
        createdAt: now,
      },
    }),
  )
  console.log(`seeded ${item.itemId} — ${item.name} (₹${item.price})`)
}

console.log(`\nSeeded ${items.length} items into ${TABLE_NAME_ENV}`)
