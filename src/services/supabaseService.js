import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const LEADERBOARD_TABLE = import.meta.env.VITE_SUPABASE_TABLE || "leaderboard_scores";

class LeaderboardService {
  constructor() {
    this.enabled = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
    this.client = this.enabled
      ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
          auth: { persistSession: false, autoRefreshToken: false },
        })
      : null;
  }

  isEnabled() {
    return this.enabled;
  }

  async submitScore(playerName, score, mode = "classic") {
    if (!this.client) {
      return { ok: false, error: "Supabase is not configured." };
    }

    const payload = {
      player_name: playerName,
      score,
      mode,
    };

    const { error } = await this.client.from(LEADERBOARD_TABLE).insert(payload);
    if (error) {
      return { ok: false, error: error.message };
    }

    return { ok: true };
  }

  async fetchTopScores(limit = 10, mode = null) {
    if (!this.client) {
      return { ok: false, scores: [], error: "Supabase is not configured." };
    }

    let query = this.client
      .from(LEADERBOARD_TABLE)
      .select("player_name, score, mode, created_at")
      .order("score", { ascending: false })
      .order("created_at", { ascending: true })
      .limit(limit);

    if (mode) {
      query = query.eq("mode", mode);
    }

    const { data, error } = await query;
    if (error) {
      return { ok: false, scores: [], error: error.message };
    }

    return { ok: true, scores: data ?? [] };
  }
}

export const leaderboardService = new LeaderboardService();
