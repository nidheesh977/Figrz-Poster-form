import { MongoClient, ObjectId } from 'mongodb';

let client = null;

const normalizeId = (id) => {
  if (typeof id === 'string' && ObjectId.isValid(id)) {
    return new ObjectId(id);
  }
  return id;
};

const serializeDoc = (doc) => {
  if (!doc) return null;
  if (doc._id) {
    doc._id = doc._id.toString();
  }
  return doc;
};

export const getDb = (env) => {
  // If MONGODB_URI is missing, throw a helpful message
  if (!env.MONGODB_URI) {
    throw new Error(
      "Missing MONGODB_URI. Please set it using 'wrangler secret put MONGODB_URI'."
    );
  }

  if (!client) {
    client = new MongoClient(env.MONGODB_URI, {
      maxPoolSize: 1,
      serverSelectionTimeoutMS: 5000,
    });
  }

  const db = client.db(env.MONGODB_DATABASE || 'poster_calendar');

  return {
    collection: (name) => ({
      find: async (filter = {}, sort = {}, limit = 1000) => {
        const queryFilter = { ...filter };
        if (queryFilter._id) {
          queryFilter._id = normalizeId(queryFilter._id);
        }

        let query = db.collection(name).find(queryFilter);
        if (sort && Object.keys(sort).length > 0) {
          query = query.sort(sort);
        }
        if (limit) {
          query = query.limit(limit);
        }

        const docs = await query.toArray();
        return docs.map(serializeDoc);
      },
      findOne: async (filter = {}) => {
        const queryFilter = { ...filter };
        if (queryFilter._id) {
          queryFilter._id = normalizeId(queryFilter._id);
        }

        const doc = await db.collection(name).findOne(queryFilter);
        return serializeDoc(doc);
      },
      insertOne: async (document) => {
        const res = await db.collection(name).insertOne(document);
        return {
          insertedId: res.insertedId.toString()
        };
      },
      insertMany: async (documents) => {
        const res = await db.collection(name).insertMany(documents);
        return {
          insertedCount: res.insertedCount,
          insertedIds: Object.fromEntries(
            Object.entries(res.insertedIds).map(([k, v]) => [k, v.toString()])
          )
        };
      },
      updateOne: async (filter, update, upsert = false) => {
        const queryFilter = { ...filter };
        if (queryFilter._id) {
          queryFilter._id = normalizeId(queryFilter._id);
        }

        const res = await db.collection(name).updateOne(queryFilter, update, { upsert });
        return {
          matchedCount: res.matchedCount,
          modifiedCount: res.modifiedCount,
          upsertedId: res.upsertedId ? res.upsertedId.toString() : null
        };
      },
      deleteOne: async (filter) => {
        const queryFilter = { ...filter };
        if (queryFilter._id) {
          queryFilter._id = normalizeId(queryFilter._id);
        }

        const res = await db.collection(name).deleteOne(queryFilter);
        return {
          deletedCount: res.deletedCount
        };
      },
      countDocuments: async (filter = {}) => {
        const queryFilter = { ...filter };
        if (queryFilter._id) {
          queryFilter._id = normalizeId(queryFilter._id);
        }

        const count = await db.collection(name).countDocuments(queryFilter);
        return count;
      }
    })
  };
};
