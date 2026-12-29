import { supabase } from "../../lib/supabase";
import { parseState } from "../../lib/storage";
import { ConflictError } from "./engine";
import type { RemoteStore, Snapshot } from "./engine";
function decode(row: { payload: unknown; revision: number }): Snapshot {
  if (!Number.isSafeInteger(row.revision) || row.revision < 1)
    throw new Error("Sunucu sürümü geçersiz.");
  return {
    data: parseState(JSON.stringify(row.payload)),
    revision: row.revision,
  };
}
export const remoteStore = (userId: string): RemoteStore => ({
  async read() {
    const { data, error } = await supabase!
      .from("becoming_states")
      .select("payload,revision")
      .eq("user_id", userId)
      .maybeSingle();
    if (error) throw error;
    return data ? decode(data) : null;
  },
  async write(payload, expected_revision, mutationId) {
    const { data, error } = await supabase!.rpc("sync_becoming_state", {
      new_payload: payload,
      expected_revision,
      expected_user_id: userId,
      mutation_id: mutationId,
    });
    if (error) {
      if (error.code === "40001") throw new ConflictError();
      throw error;
    }
    return decode(data);
  },
});
