const config = {
  env: {
    apiEndpoint: process.env.API_ENDPOINT!,
    prodApiEndpoint: process.env.NEXT_PROD_API_ENDPOINT,
    appUrl: process.env.APP_URL!,
    imagekit: {
      publicKey: process.env.IMAGEKIT_PUBLIC_KEY!,
      privateKey: process.env.IMAGEKIT_PRIVATE_KEY!,
      urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT!,
    },
    databaseUrl: process.env.DATABASE_URL!,
    upstash: {
      redisUrl: process.env.UPSTASH_REDIS_REST_URL!,
      redisToken: process.env.UPSTASH_REDIS_REST_TOKEN!,
      qstashUrl: process.env.QSTASH_URL,
      qstashToken: process.env.QSTASH_TOKEN,
    },
    resendToken: process.env.RESEND_TOKEN!,
  },
};
export default config;