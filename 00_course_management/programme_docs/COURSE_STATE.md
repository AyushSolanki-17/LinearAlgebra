# Linear Algebra Course State

Last updated: 2026-11-28

This file records known learning history and current status. It is
intentionally conservative. Studied does not mean mastered.

## Learner profile and preferences

-   Wants deep, durable mastery of mathematics and the complete MIT
    18.06 course.
-   Prefers first-principles teaching, intuition, geometry, derivations,
    proofs, worked examples, Python/NumPy experiments, applications, and
    understanding checks.
-   Wants to become capable of solving unfamiliar problems and
    explaining mathematics confidently at a whiteboard.
-   Wants honest, direct feedback without sugar-coating.
-   Concise answers are acceptable; do not demand essays unnecessarily.
-   Does not want repetitive elementary quizzes or unnecessary restarts.
-   Wants colour-coded handwritten notes.
-   Does not want ChatGPT to rely on Codex or Claude Code for teaching.
-   ChatGPT is the primary professor and examiner.
-   Codex and Claude Code are separate, optional tools; assume no
    automatic connection between them and ChatGPT.
-   Avoid apostrophe contractions.

## Progress summary

### Lectures 1--4

These lectures have been studied previously. Topics include:

**Lecture 1 --- Geometry of Linear Equations** - Ax = b and row/column
pictures. - Intersections of lines and planes. - Unique, no, and
infinitely many solutions. - Redundant equations. - Column span and
independence. - Matrix transformations and information loss. -
Overdetermined consistency versus uniqueness.

Outstanding: - Independently complete MIT Problem Set 1.1. - Reassess
concepts using fresh transfer problems.

**Lecture 2 --- Elimination with Matrices** - Gaussian/forward
elimination. - Multipliers, pivots, upper triangular U, back
substitution. - Zero pivots, row exchanges, skipped pivot columns. -
Augmented matrices. - Elementary elimination matrices and left
multiplication. - Matrix multiplication order and noncommutativity. -
Permutation matrices and inverse/reversibility of elimination matrices.

Outstanding: - Independently complete MIT Problem Set 1.2. - Revisit
Pascal matrix exercises and order of row operations.

Important correction to preserve: - Operations using the same unchanged
source row can commute in appropriate cases. - The operations R2 \<-
R2 - 2R1 and R3 \<- R3 - 3R2 do not generally commute, because the
second operation uses a changed row 2 if applied after the first.

**Lecture 3 --- Multiplication and Inverse Matrices** - Row-column,
columns, rows, outer product, and block multiplication. - Outer products
and rank at most one. - Rank(AB) \<= min(rank(A), rank(B)). -
Invertibility, singularity, nullspace. - Left/right inverses for
rectangular matrices. - Gauss-Jordan inverse and elimination matrices.

Outstanding: - Independently complete MIT Problem Set 1.3. - Revisit
symbolic inverse and distributivity exercises.

**Lecture 4 --- Factorisation into A = LU** - Product inverse and
transpose identities. - Deriving LU from elimination. - Multipliers in
L. - Solving through Ly = b and Ux = y. - Multiple right-hand sides. -
Singular matrices may still have LU. - Pivoting and PA = LU. - Numerical
stability and partial pivoting.

Outstanding: - Independently complete MIT Problem Set 1.4. - Revisit
parameterised LU and pivot conditions.

### Lecture 5 --- Transposes, Permutations, Vector Spaces

Studied: - Permutation matrices, cycles, powers, inverse and
transpose. - Transpose identities and rank preservation. - Symmetric and
skew-symmetric matrices. - Symmetric/skew decomposition. - Vector spaces
and subspaces. - Span, basis, independence and dimension. - Column space
and solvability.

Previous initial quiz: 9/10.

Known issue: - For a column space plane z = 0, the learner initially
incorrectly stated Ax = b is solvable only when b = 0. Correct condition
is b3 = 0.

Outstanding: - Independently complete MIT Problem Set 1.5. -
Prove/calculate dimensions of symmetric and skew-symmetric matrix
spaces. - Revisit permutation cycles and subspace
proofs/counterexamples.

### Lecture 6 --- Column Space and Nullspace

Studied: - C(A) as reachable outputs in R\^m. - N(A) as inputs mapped to
zero in R\^n. - Ax = b solvability iff b is in C(A). - All solutions of
a consistent system are x_p + z, with z in N(A). - Homogeneous solution
sets versus affine translates. - Uniqueness and nonzero nullspace. - Row
operations preserve nullspace but generally change column space. - Sums
and intersections of subspaces. - Stacked nullspaces.

Previous final assessment: 8/10.

Known mistakes and repairs required: - Misclassified a plane with a free
coordinate as a line. - Initially thought two planes through the origin
in R3 might intersect only at the origin; they share at least a line. -
Initially thought the sum of two planes is a plane; distinct planes
through the origin in R3 span R3. - Initially thought nonzero nullspace
prevents full output reachability; a matrix can have full row rank and
nonzero nullspace. - Initially confused adding a nullspace vector to a
particular solution; Ax_p = b and Az = 0 imply A(x_p + z) = b. - A
nullspace line translates to a line of solutions, not a plane.

Outstanding: - Independently complete MIT Problem Set 1.6. - Formal
proofs for S+T being a subspace and span(S union T) = S+T. - Affine
plane parameterisation. - Stacked nullspace identity N(\[A;B\]) = N(A)
intersection N(B).

### Lecture 7 --- Solving Ax = 0: Pivot Variables, Special Solutions

Studied: - Elimination on rectangular matrices. - Pivot and free
variables. - Skipped pivot columns. - Special solutions. - RREF. -
Nullspace basis matrix. - Rank-nullity. - Row operations preserve
nullspace. - Column space changes under left multiplication. - RREF
uniqueness versus non-uniqueness of ordinary echelon forms.

Worked example studied: A = \[1 2 2 2 2 4 6 8 3 6 8 10\]

U = \[1 2 2 2 0 0 2 4 0 0 0 0\]

Pivots in columns 1 and 3; free variables x2 and x4.

Special solutions: (-2,1,0,0)\^T and (2,0,-2,1)\^T.

The learner independently solved a custom 3x5 matrix and correctly found
its RREF, rank, pivot/free variables, and three special solutions.

Known gaps: - Initially gave the wrong shape for a 7x10 rank-6 nullspace
basis; correct shape is 10x4. - Needed a stronger explanation of
independence of special solutions. - RREF uniqueness needs a proper
proof/structural explanation. - Product-rank problem remains incomplete.

Outstanding MIT exercises: - Problem Set 1.7.1: Matrix: \[1 5 7 9 0 4 1
7 2 -2 11 -3\] Find RREF, rank, and special solutions. - Problem Set
1.7.2: For B = \[\[1,1\],\[1,1\]\], construct A1 and A2 such that
rank(A1B)=1 and rank(A2B)=0.

Important transfer result to revisit: If A is 5x3 with rank 2 and B is
3x4 with rank 3, then B maps R4 onto R3. Therefore image(AB) =
A(image(B)) = image(A), so rank(AB) = rank(A) = 2.

## Overall current status

-   Lectures 1--7 have been studied, but they are not all certified as
    mastered.
-   Official MIT problem sets 1.1--1.7 have not all been independently
    completed.
-   The learner has demonstrated computational ability on some
    elimination/nullspace tasks.
-   The learner has expressed difficulty transferring knowledge across
    topics and defending reasoning under unfamiliar cross-questioning.
-   A comprehensive consolidation and resource audit is required before
    moving forward.
-   Do not restart with elementary vector definitions without diagnosing
    an actual gap.
-   Do not move directly to Lecture 8 as if the first seven lectures
    were fully mastered.

## Next actions

1.  Establish and verify the full MIT Fall 2011 resource inventory.
2.  Build the permanent learning documents and local resource archive.
3.  Audit Lectures 1--7 against the full lecture, summary, reading,
    recitation, exercise, and solution resources.
4.  Update this file with evidence-based status for each topic.
5.  Begin targeted consolidation, repairing gaps without unnecessary
    repetition.
6.  Continue through every remaining MIT 18.06 unit, problem set, and
    examination.

## Status language

Use these labels precisely: - Not started - Resources reviewed -
Taught/discussed - Practised with assistance - Independent
demonstration - Proof/transfer demonstrated - Delayed retrieval passed -
Mastered

Do not promote a topic to a stronger status without evidence.
