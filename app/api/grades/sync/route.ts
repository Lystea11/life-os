import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { fetchAllGrades } from "@/lib/api/edsby";
import type { EdsByAssignment } from "@/types/grades";

export async function POST() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let allGrades: Record<string, EdsByAssignment[]>;
  try {
    allGrades = await fetchAllGrades();
  } catch (err) {
    return NextResponse.json(
      { error: `Edsby fetch failed: ${err instanceof Error ? err.message : String(err)}` },
      { status: 502 }
    );
  }

  // Debug: log what came back from the parser
  const debug: Record<string, number> = {};
  for (const [classId, assignments] of Object.entries(allGrades)) {
    debug[classId] = assignments.length;
  }
  console.log("[grades/sync] parsed counts:", debug);

  const db = createServiceClient();
  let synced = 0;
  const classes: string[] = [];

  for (const [classId, assignments] of Object.entries(allGrades)) {
    if (!assignments.length) continue;
    classes.push(classId);

    const rows = assignments.map((a) => {
      const avgScore =
        a.strands.length > 0
          ? a.strands.reduce((sum, s) => sum + s.score, 0) / a.strands.length
          : 0;

      return {
        user_id: user.id,
        edsby_id: a.id,
        class_id: a.classId,
        title: a.title,
        score: avgScore,
        max_score: 1000,
        weight: a.assignmentType === "major" ? 1 : 0,
        date: a.gradedDate ? a.gradedDate.slice(0, 10) : new Date().toISOString().slice(0, 10),
        source: "edsby" as const,
        metadata: {
          strands: a.strands,
          gradedDate: a.gradedDate,
          dueDate: a.dueDate,
          isLate: a.isLate,
          isMissing: a.isMissing,
          teacherComment: a.teacherComment,
          overallLetterCode: a.overallLetterCode,
          assignmentType: a.assignmentType,
          gradeKind: a.gradeKind,
          typeRaw: a.typeRaw,
          description: a.description,
          summative: a.summative,
          scheme: a.scheme,
          unitName: a.unitName,
          unitId: a.unitId,
          taskStatus: a.taskStatus,
          nodesubtype: a.nodesubtype,
          standardCodes: a.standardCodes,
          courseTitle: a.courseTitle,
          strandWeights: a.strandWeights,
        },
      };
    });

    // Upsert in batches of 50
    for (let i = 0; i < rows.length; i += 50) {
      const batch = rows.slice(i, i + 50);
      const { error } = await db
        .from("grade_entries")
        .upsert(batch, { onConflict: "user_id,edsby_id" });

      if (error) {
        console.error(`Upsert error for ${classId}:`, error);
        continue;
      }
      synced += batch.length;
    }
  }

  return NextResponse.json({
    synced,
    classes,
    syncedAt: new Date().toISOString(),
    debug,
  });
}
