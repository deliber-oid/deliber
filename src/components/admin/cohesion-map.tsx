"use client";

import { Scatter, ScatterChart, Tooltip, XAxis, YAxis, ResponsiveContainer } from "recharts";
import type { ClusterProfile } from "@/lib/cluster-profiles";

type MapPoint = {
  x: number;
  y: number;
  clusterId: number;
};

function ClusterTooltip({
  active,
  payload,
  profiles,
}: {
  active?: boolean;
  payload?: { payload: MapPoint }[];
  profiles: ClusterProfile[];
}) {
  if (!active || !payload?.[0]) return null;
  const point = payload[0].payload;
  const profile = profiles.find((item) => item.clusterId === point.clusterId);
  return (
    <div className="tile max-w-xs px-3 py-2 text-xs leading-relaxed">
      <p className="font-semibold">
        Grupo {point.clusterId}
        {profile ? ` · ${profile.size} sesiones` : ""}
      </p>
      {profile && profile.traits.length > 0 ? (
        profile.traits.map((trait) => (
          <p key={trait} className="mt-1">
            {trait}
          </p>
        ))
      ) : (
        <p className="mt-1">Sin afirmación claramente distintiva respecto del resto de grupos.</p>
      )}
    </div>
  );
}

export function CohesionMap({ points, profiles }: { points: MapPoint[]; profiles: ClusterProfile[] }) {
  if (points.length === 0) {
    return (
      <p className="tile px-4 py-6 text-sm text-muted-foreground">
        No hay plano de grupos. Hace falta una muestra suficiente y el servicio analítico en marcha.
      </p>
    );
  }

  const series = profiles.map((profile) => ({
    ...profile,
    points: points.filter((point) => point.clusterId === profile.clusterId),
  }));

  return (
    <div className="tile px-3 py-4">
      <div className="h-[360px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 12, right: 12, bottom: 8, left: 0 }}>
            <XAxis type="number" dataKey="x" name="PC1" tick={{ fontSize: 11, fill: "#6e6278" }} stroke="#cbd5e1" axisLine={false} tickLine={false} />
            <YAxis type="number" dataKey="y" name="PC2" tick={{ fontSize: 11, fill: "#6e6278" }} stroke="#cbd5e1" axisLine={false} tickLine={false} />
            <Tooltip content={<ClusterTooltip profiles={profiles} />} cursor={{ strokeDasharray: "3 3" }} />
            {series.map((group) => (
              <Scatter key={group.clusterId} name={`Grupo ${group.clusterId}`} data={group.points} fill={group.color} />
            ))}
          </ScatterChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-3 space-y-2 px-2 text-xs leading-relaxed text-muted-foreground">
        {profiles.map((profile) => (
          <li key={profile.clusterId}>
            <span className="mr-2 inline-block size-2 align-middle" style={{ background: profile.color }} />
            <span className="font-semibold text-foreground">Grupo {profile.clusterId}</span>
            {` · ${profile.size} sesiones. `}
            {profile.traits.length > 0
              ? profile.traits.join(" ")
              : "Sin afirmación claramente distintiva respecto del resto de grupos."}
          </li>
        ))}
      </ul>
    </div>
  );
}
