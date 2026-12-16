import { authed } from '../../orpc.ts';

export const connectionsRouter = {
  list: authed.connections.list.handler(async ({ context }) => {
    const connections = await context.container.connectionsService.list(context.user.id);
    return connections.map((connection) => ({
      provider: connection.provider,
      accountName: connection.accountName,
      connectedAt: connection.createdAt,
    }));
  }),

  connect: authed.connections.connect.handler(async ({ input, context }) => {
    const { connectFlowService, connectCookie } = context.container;
    const { url, sealedState } = await connectFlowService.start(context.user.id, input.provider);
    context.resHeaders?.append('set-cookie', connectCookie.set(sealedState));
    return { url };
  }),

  disconnect: authed.connections.disconnect.handler(({ input, context }) =>
    context.container.connectionsService.disconnect(context.user.id, input.provider),
  ),
};
