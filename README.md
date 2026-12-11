# Resend with Double Opt-In

This is a simple example of how to use Resend with double opt-in for a Segment. It uses the [Next.js App Router](https://nextjs.org/docs/app) and [Resend](https://resend.com) Segments.

## Prerequisites

To run this example you will need:

- A [Resend account](https://resend.com/)
- A [Resend API Key](https://resend.com/docs/create-an-api-key)
- A [Segment](https://resend.com/docs/dashboard/segments/introduction)

## Instructions

1. Define environment variables in `.env` file.

```sh
cp .env.example .env
```

> [!NOTE]
> `SECRET_PASSPHRASE` is used to encrypt and authenticate confirmation tokens. It is required and must be at least 32 characters. Make it unique and complex.
>
> Generate a new secret passphrase in your `.env` file by running: `npm run generate-secret`

Fill in your `RESEND_API_KEY` and `RESEND_SEGMENT_ID` in the `.env` file.

2. Install dependencies:

```sh
npm install
# or
yarn
```

3. Run Next.js locally:

```sh
npm run dev
```

4. Sign up using the form on the homepage.

The form will add the user to the segment as an unsubscribed contact and send a confirmation email.

5. Check your inbox for a confirmation email.

Confirming the subscription will change the user to a subscribed contact.

## License

MIT License
