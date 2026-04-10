export default {
  routes: [
    {
      method: 'POST',
      path: '/messages/submit',
      handler: 'message.submit',
      config: {
        auth: false,
      },
    },
  ],
};
