import assert from "node:assert/strict";
import test from "node:test";
import action from "../actions/delete-playlist-items/delete-playlist-items.mjs";

async function remove(videoIds, deleted) {
  let summary;
  const youtubeDataApi = {
    async youtube() {
      return {
        playlistItems: {
          async delete({
            id, onBehalfOfContentOwner,
          }) {
            assert.equal(onBehalfOfContentOwner, "owner");
            deleted.push(id);
          },
        },
      };
    },
  };
  await action.run.call({
    youtubeDataApi,
    videoIds,
    playlistId: "PL123",
    onBehalfOfContentOwner: "owner",
  }, {
    $: {
      export(key, value) {
        assert.equal(key, "$summary");
        summary = value;
      },
    },
  });
  return summary;
}

test("a playlist item ID from a trigger is sent in one request", async () => {
  const deleted = [];
  const summary = await remove("UEx123", deleted);
  assert.deepEqual(deleted, [
    "UEx123",
  ]);
  assert.match(summary, /deleted 1 item from playlist with ID PL123/);
});

test("multiple selected items are deleted in order", async () => {
  const ids = [
    "UEx123",
    "UEx456",
  ];
  const deleted = [];
  const summary = await remove(ids, deleted);
  assert.deepEqual(deleted, ids);
  assert.match(summary, /deleted 2 items from playlist with ID PL123/);
});

test("invalid input is rejected before deleting any items", async () => {
  const deleted = [];
  await assert.rejects(remove([
    "UEx123",
    "",
  ], deleted), /playlist item ID/);
  assert.deepEqual(deleted, []);
});
