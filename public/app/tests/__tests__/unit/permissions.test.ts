import { getEnvParentPermissions } from "@core/lib/graph";
import { Graph } from "@core/types";

const userId = "user";
const blockId = "block";
const permittedAppId = "permittedApp";
const otherAppId = "otherApp";

const graph = {
  basicUser: {
    type: "orgRole",
    id: "basicUser",
    isDefault: true,
    defaultName: "Basic User",
  },
  developer: {
    type: "appRole",
    id: "developer",
    isDefault: true,
    defaultName: "Developer",
  },
  [userId]: { type: "orgUser", id: userId, orgRoleId: "basicUser" },
  [blockId]: { type: "block", id: blockId },
  [permittedAppId]: { type: "app", id: permittedAppId },
  [otherAppId]: { type: "app", id: otherAppId },
  permittedAppBlock: {
    type: "appBlock",
    id: "permittedAppBlock",
    appId: permittedAppId,
    blockId,
    orderIndex: 0,
  },
  otherAppBlock: {
    type: "appBlock",
    id: "otherAppBlock",
    appId: otherAppId,
    blockId,
    orderIndex: 0,
  },
  permittedAppUserGrant: {
    type: "appUserGrant",
    id: "permittedAppUserGrant",
    userId,
    appId: permittedAppId,
    appRoleId: "developer",
  },
} as unknown as Graph.Graph;

describe("getEnvParentPermissions", () => {
  test("should keep a block's own-locals permission when the user has a role on only some of its connected apps", () => {
    const hasOwnLocalsPermission = getEnvParentPermissions(
      graph,
      blockId,
      userId
    ).has("app_read_own_locals");

    expect(hasOwnLocalsPermission).toBe(true);
  });

  test("should give no block permissions when the user has no role on any connected app", () => {
    const { permittedAppUserGrant, ...graphWithoutGrant } = graph;

    const permissions = getEnvParentPermissions(
      graphWithoutGrant,
      blockId,
      userId
    );

    expect(Array.from(permissions)).toEqual([]);
  });
});
