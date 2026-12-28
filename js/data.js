/* =====================================================================
   JEE Backlog Killer — research dataset
   ---------------------------------------------------------------------
   Weightage numbers (w) are copied from Margdarshan's tally of 35 official
   NTA JEE Main Paper-1 shifts (2024 Jan+Apr, Apr 2025, Apr 2026; 2,895
   questions, post-2024 syllabus). y24/y25/y26 = that chapter's share of the
   subject's questions in that year; avg = plain 3-year average; shifts =
   papers (out of 35) with at least one question. Tier thresholds are the
   source's own: High >= 5 %, Medium 3–4.9 %, Low < 3 %.
   pv = PYQ Vault's average questions per 25-question paper:
   [2021–24, 2025–26]. Only that source's top-10 chapters are published, so
   pv is null elsewhere.
   hours / diff are PLANNING ESTIMATES (not research data) for a first full
   pass: theory + problem practice + PYQs. Students can tune pace in-app.
   c12 = Class 12 chapters that reuse this chapter. core:true means the
   Class 12 chapter cannot be learnt properly without it; core:false means
   it helps. Each link names the exact concept reused (NCERT mapping).
   ===================================================================== */

window.JEE = (function () {
  const SUBJECTS = {
    P: { key: 'P', name: 'Physics', short: 'Phy' },
    C: { key: 'C', name: 'Chemistry', short: 'Chem' },
    M: { key: 'M', name: 'Mathematics', short: 'Maths' },
  };

  // ---------------- Class 12 chapters (targets of dependencies) -------------
  const CLASS12 = [
    // Physics
    { id: 'ecf', subj: 'P', name: 'Electric Charges & Fields', avg: 3.6 },
    { id: 'epc', subj: 'P', name: 'Electrostatic Potential & Capacitance', avg: 4.4 },
    { id: 'ce', subj: 'P', name: 'Current Electricity', avg: 5.5 },
    { id: 'mcm', subj: 'P', name: 'Moving Charges & Magnetism', avg: 5.3 },
    { id: 'mm', subj: 'P', name: 'Magnetism & Matter', avg: 1.2 },
    { id: 'emi', subj: 'P', name: 'Electromagnetic Induction', avg: 2.3 },
    { id: 'ac', subj: 'P', name: 'Alternating Current', avg: 3.0 },
    { id: 'emw', subj: 'P', name: 'Electromagnetic Waves', avg: 2.6 },
    { id: 'wo', subj: 'P', name: 'Wave Optics', avg: 4.8 },
    { id: 'dual', subj: 'P', name: 'Dual Nature of Radiation & Matter', avg: 3.3 },
    { id: 'atoms', subj: 'P', name: 'Atoms', avg: 3.0 },
    { id: 'nuclei', subj: 'P', name: 'Nuclei', avg: 2.7 },
    // Chemistry
    { id: 'sol', subj: 'C', name: 'Solutions', avg: 5.0 },
    { id: 'elec', subj: 'C', name: 'Electrochemistry', avg: 4.2 },
    { id: 'kin', subj: 'C', name: 'Chemical Kinetics', avg: 4.9 },
    { id: 'dfb', subj: 'C', name: 'd- and f-Block Elements', avg: 5.6 },
    { id: 'coord', subj: 'C', name: 'Coordination Compounds', avg: 7.1 },
    { id: 'pb12', subj: 'C', name: 'p-Block (Groups 15–18)', avg: 4.7, shared: true },
    { id: 'halo', subj: 'C', name: 'Haloalkanes & Haloarenes', avg: 2.9 },
    { id: 'alc', subj: 'C', name: 'Alcohols, Phenols & Ethers', avg: 3.6 },
    { id: 'ald', subj: 'C', name: 'Aldehydes, Ketones & Carboxylic Acids', avg: 4.8 },
    { id: 'amines', subj: 'C', name: 'Amines', avg: 4.5 },
    { id: 'bio', subj: 'C', name: 'Biomolecules', avg: 4.1 },
    { id: 'pract', subj: 'C', name: 'Practical Chemistry (Class 12 part)', avg: 4.1, shared: true },
    // Maths
    { id: 'itf', subj: 'M', name: 'Inverse Trigonometric Functions', avg: 2.3 },
    { id: 'matdet', subj: 'M', name: 'Matrices & Determinants', avg: 7.0 },
    { id: 'cd', subj: 'M', name: 'Continuity & Differentiability', avg: 6.2, shared: true },
    { id: 'aod', subj: 'M', name: 'Application of Derivatives', avg: 2.9 },
    { id: 'indef', subj: 'M', name: 'Indefinite Integration', avg: 1.2 },
    { id: 'defint', subj: 'M', name: 'Definite Integration', avg: 5.5 },
    { id: 'area', subj: 'M', name: 'Area Under Curves', avg: 3.7 },
    { id: 'de', subj: 'M', name: 'Differential Equations', avg: 4.8 },
    { id: 'vec', subj: 'M', name: 'Vector Algebra', avg: 5.0 },
    { id: 'd3', subj: 'M', name: '3D Geometry', avg: 7.5, shared: true },
    { id: 'prob12', subj: 'M', name: 'Probability (conditional, Bayes, distributions)', avg: 4.0, shared: true },
  ];

  const w = (y24, y25, y26, avg, shifts, tier) => ({ y24, y25, y26, avg, shifts, tier });
  const d = (id, core, why) => ({ id, core, why });

  // ---------------- Class 11 chapters (the backlog) -------------------------
  const CHAPTERS = [
    // ============================ PHYSICS ============================
    {
      id: 'p_units', subj: 'P', name: 'Units & Measurements', ncert: 'NCERT XI Ch 1',
      unit: 'Unit 1 · Units and Measurements', hours: 8, diff: 1,
      w: w(4.4, 7.5, 5.8, 5.9, 34, 'High'), pv: [1.2, 1.7],
      pre: [], c12: [],
      note: 'Dimensional analysis and error propagation are used to sanity-check formulas in every Class 12 chapter, and in the Experimental Skills unit (Vernier, screw gauge).',
      topics: 'SI units, significant figures, errors, dimensional analysis',
    },
    {
      id: 'p_kin', subj: 'P', name: 'Kinematics', ncert: 'NCERT XI Ch 2–3 (straight line + plane)',
      unit: 'Unit 2 · Kinematics', hours: 22, diff: 2,
      w: w(6.3, 6.0, 4.4, 5.6, 32, 'High'), pv: null,
      pre: ['p_units'],
      c12: [
        d('mcm', true, 'Circular and helical paths of a charge in a magnetic field are uniform circular motion + relative motion.'),
        d('ecf', true, 'A charge in a uniform electric field moves exactly like a projectile under constant acceleration.'),
      ],
      topics: 'Motion graphs, relative velocity, projectile motion, uniform circular motion, vectors',
    },
    {
      id: 'p_nlm', subj: 'P', name: 'Laws of Motion', ncert: 'NCERT XI Ch 4',
      unit: 'Unit 3 · Laws of Motion', hours: 20, diff: 3,
      w: w(6.3, 3.0, 4.0, 4.4, 31, 'Medium'), pv: null,
      pre: ['p_kin'],
      c12: [
        d('mcm', true, 'Lorentz force problems are F = ma with a centripetal force; free-body diagrams carry over directly.'),
        d('ecf', true, 'Equilibrium of charges and charged bodies on strings are Newton\'s-law force-balance problems.'),
        d('emi', false, 'Sliding-rod (motional emf) problems combine magnetic force with Newton\'s second law.'),
      ],
      topics: 'FBDs, friction, constraint motion, pseudo force, circular dynamics, banking',
    },
    {
      id: 'p_wep', subj: 'P', name: 'Work, Energy & Power', ncert: 'NCERT XI Ch 5',
      unit: 'Unit 4 · Work, Energy and Power', hours: 16, diff: 2,
      w: w(3.1, 1.5, 3.1, 2.6, 23, 'Low'), pv: null,
      pre: ['p_nlm'],
      c12: [
        d('epc', true, 'Electric potential energy is defined through work done by a conservative force.'),
        d('dual', true, 'Einstein\'s photoelectric equation is energy conservation: hν = φ + KEmax.'),
        d('atoms', true, 'Bohr-model energy levels use kinetic + potential energy of the electron.'),
        d('ce', false, 'Electrical power and energy (P = VI, I²R) reuse the work–power relations.'),
        d('nuclei', false, 'Q-value and energy release in decay/fission use energy conservation.'),
      ],
      topics: 'Work by variable force, work-energy theorem, springs, vertical circle, collisions',
    },
    {
      id: 'p_rot', subj: 'P', name: 'System of Particles & Rotational Motion', ncert: 'NCERT XI Ch 6',
      unit: 'Unit 5 · Rotational Motion', hours: 26, diff: 3,
      w: w(3.9, 6.5, 5.3, 5.2, 31, 'High'), pv: [1.1, 1.6],
      pre: ['p_nlm', 'p_wep'],
      c12: [
        d('mcm', true, 'Torque on a current loop and magnetic dipole moment are rotational-dynamics ideas.'),
        d('ecf', true, 'Torque on an electric dipole in a uniform field (τ = p × E).'),
        d('atoms', true, 'Bohr\'s postulate quantises angular momentum (mvr = nh/2π).'),
        d('mm', false, 'Bar magnet as a dipole: torque and potential energy in a field.'),
        d('emi', false, 'EMF induced in a rotating rod or coil uses angular velocity.'),
      ],
      topics: 'Centre of mass, moment of inertia, torque, angular momentum, rolling',
    },
    {
      id: 'p_grav', subj: 'P', name: 'Gravitation', ncert: 'NCERT XI Ch 7',
      unit: 'Unit 6 · Gravitation', hours: 12, diff: 2,
      w: w(3.9, 2.5, 2.2, 2.9, 27, 'Low'), pv: null,
      pre: ['p_nlm', 'p_wep'],
      c12: [
        d('ecf', true, 'Coulomb\'s law is the electric twin of Newton\'s inverse-square law; shell results map to Gauss\'s law.'),
        d('epc', true, 'Potential and potential energy of point masses map one-to-one onto point charges.'),
        d('atoms', false, 'The electron orbit in the Bohr model is solved like a satellite orbit.'),
      ],
      topics: 'g variation, gravitational potential, escape & orbital velocity, satellites, Kepler',
    },
    {
      id: 'p_solids', subj: 'P', name: 'Mechanical Properties of Solids', ncert: 'NCERT XI Ch 8',
      unit: 'Unit 7 · Properties of Solids and Liquids', hours: 6, diff: 1,
      w: w(2.2, 3.0, 4.9, 3.4, 23, 'Medium'), pv: null,
      pre: ['p_nlm'], c12: [],
      topics: 'Stress, strain, Young\'s / bulk / rigidity modulus, elastic energy',
    },
    {
      id: 'p_fluids', subj: 'P', name: 'Mechanical Properties of Fluids', ncert: 'NCERT XI Ch 9',
      unit: 'Unit 7 · Properties of Solids and Liquids', hours: 12, diff: 2,
      w: w(4.4, 4.0, 4.4, 4.3, 30, 'Medium'), pv: [0.7, 1.1],
      pre: ['p_nlm', 'p_wep'], c12: [],
      topics: 'Pressure, Pascal, Bernoulli, viscosity & Stokes, surface tension, capillarity',
    },
    {
      id: 'p_thermal', subj: 'P', name: 'Thermal Properties of Matter', ncert: 'NCERT XI Ch 10',
      unit: 'Unit 7 · Heat and calorimetry', hours: 8, diff: 1,
      w: w(0.4, 2.0, 0.9, 1.1, 8, 'Low'), pv: null,
      pre: ['p_units'],
      c12: [d('ce', false, 'Temperature dependence of resistance and heating effects of current.')],
      topics: 'Thermal expansion, calorimetry, latent heat, conduction, radiation',
    },
    {
      id: 'p_thermo', subj: 'P', name: 'Thermodynamics', ncert: 'NCERT XI Ch 11',
      unit: 'Unit 8 · Thermodynamics', hours: 12, diff: 2,
      w: w(3.1, 5.0, 4.4, 4.2, 31, 'Medium'), pv: [0.8, 1.1],
      pre: ['p_thermal', 'p_wep'], c12: [],
      note: 'Also the physics foundation for Chemical Thermodynamics (Class 11 Chemistry).',
      topics: 'First law, isothermal/adiabatic processes, PV diagrams, heat engines, second law',
    },
    {
      id: 'p_ktg', subj: 'P', name: 'Kinetic Theory of Gases', ncert: 'NCERT XI Ch 12',
      unit: 'Unit 9 · Kinetic Theory of Gases', hours: 7, diff: 1,
      w: w(3.1, 3.0, 2.7, 2.9, 29, 'Low'), pv: null,
      pre: ['p_thermo'], c12: [],
      topics: 'Pressure of an ideal gas, rms speed, degrees of freedom, equipartition, mean free path',
    },
    {
      id: 'p_osc', subj: 'P', name: 'Oscillations', ncert: 'NCERT XI Ch 13',
      unit: 'Unit 10 · Oscillations and Waves', hours: 12, diff: 2,
      w: w(2.2, 1.0, 3.1, 2.1, 20, 'Low'), pv: null,
      pre: ['p_nlm', 'p_wep'],
      c12: [
        d('ac', true, 'AC voltages/currents are SHM-type sinusoids; phase and phasors start here.'),
        d('emi', false, 'LC oscillations follow the same differential equation as a spring–mass system.'),
        d('emw', false, 'EM waves are oscillating E and B fields.'),
      ],
      topics: 'SHM equation, phase, energy in SHM, spring–mass, simple pendulum',
    },
    {
      id: 'p_waves', subj: 'P', name: 'Waves', ncert: 'NCERT XI Ch 14',
      unit: 'Unit 10 · Oscillations and Waves', hours: 14, diff: 2,
      w: w(1.7, 3.5, 0.9, 2.0, 17, 'Low'), pv: null,
      pre: ['p_osc'],
      c12: [
        d('wo', true, 'Interference and YDSE are superposition of waves with a path difference.'),
        d('emw', true, 'Wave equation, v = fλ and transverse-wave description.'),
        d('dual', false, 'de Broglie wavelength builds on the idea of wavelength and standing waves.'),
      ],
      topics: 'Wave equation, speed of waves, superposition, standing waves, organ pipes, beats',
    },

    // =========================== CHEMISTRY ===========================
    {
      id: 'c_mole', subj: 'C', name: 'Some Basic Concepts of Chemistry (Mole Concept)', ncert: 'NCERT XI Ch 1',
      unit: 'Unit 1 · Some Basic Concepts in Chemistry', hours: 10, diff: 2,
      w: w(2.6, 4.5, 4.0, 3.7, 28, 'Medium'), pv: [1.5, 1.5],
      pre: [],
      c12: [
        d('sol', true, 'Molarity, molality and mole fraction are the language of Solutions.'),
        d('elec', true, 'Faraday\'s laws are mole-of-electron stoichiometry.'),
        d('kin', false, 'Rate laws are written in concentration (mol L⁻¹).'),
        d('pract', false, 'Titration calculations (oxalic acid / Mohr\'s salt vs KMnO₄).'),
      ],
      topics: 'Mole concept, stoichiometry, limiting reagent, empirical formula, concentration terms',
    },
    {
      id: 'c_atom', subj: 'C', name: 'Structure of Atom', ncert: 'NCERT XI Ch 2',
      unit: 'Unit 2 · Atomic Structure', hours: 14, diff: 2,
      w: w(3.3, 4.5, 5.3, 4.4, 35, 'Medium'), pv: null,
      pre: [],
      c12: [
        d('dfb', true, 'Electronic configurations, unpaired electrons and spin-only magnetic moment.'),
        d('coord', true, 'Counting d-electrons for crystal-field splitting and magnetism.'),
      ],
      topics: 'Bohr model, quantum numbers, orbitals, Aufbau/Pauli/Hund, de Broglie, uncertainty',
    },
    {
      id: 'c_period', subj: 'C', name: 'Classification of Elements & Periodicity', ncert: 'NCERT XI Ch 3',
      unit: 'Unit 9 · Classification of Elements', hours: 8, diff: 1,
      w: w(3.3, 5.0, 3.6, 4.0, 31, 'Medium'), pv: null,
      pre: ['c_atom'],
      c12: [
        d('dfb', true, 'Trends in radii, ionisation enthalpy and oxidation states of transition elements.'),
        d('pb12', true, 'Group trends for groups 15–18 extend the same periodic logic.'),
        d('coord', false, 'Oxidation states and charge/size of the central metal ion.'),
      ],
      topics: 'Periodic trends: radii, IE, electron gain enthalpy, electronegativity, valence',
    },
    {
      id: 'c_bond', subj: 'C', name: 'Chemical Bonding & Molecular Structure', ncert: 'NCERT XI Ch 4',
      unit: 'Unit 3 · Chemical Bonding', hours: 18, diff: 3,
      w: w(7.6, 3.5, 4.0, 5.0, 34, 'High'), pv: [1.3, 1.3],
      pre: ['c_atom', 'c_period'],
      c12: [
        d('coord', true, 'Valence bond theory, hybridisation (sp³, dsp², d²sp³) and magnetic behaviour of complexes.'),
        d('pb12', true, 'VSEPR shapes of oxoacids, interhalogens and xenon compounds.'),
        d('halo', false, 'C–X bond polarity and hybridisation at the reacting carbon.'),
        d('alc', false, 'Hydrogen bonding explains boiling points and solubility of alcohols/phenols.'),
        d('ald', false, 'Polarity of the C=O group drives nucleophilic addition.'),
        d('amines', false, 'Lone-pair availability and hybridisation decide basicity.'),
      ],
      topics: 'VSEPR, hybridisation, MOT & bond order, dipole moment, Fajan\'s rule, H-bonding',
    },
    {
      id: 'c_thermo', subj: 'C', name: 'Chemical Thermodynamics', ncert: 'NCERT XI Ch 5',
      unit: 'Unit 4 · Chemical Thermodynamics', hours: 14, diff: 2,
      w: w(3.1, 5.5, 4.9, 4.5, 31, 'Medium'), pv: [0.8, 1.4],
      pre: ['c_mole'],
      c12: [
        d('elec', true, 'ΔG = −nFE°cell and ΔG° = −RT ln K connect cells to thermodynamics.'),
        d('kin', false, 'Energy profiles, activation energy and enthalpy of reaction.'),
        d('sol', false, 'Ideal vs non-ideal solutions use ΔH and ΔV of mixing.'),
      ],
      topics: 'First law, enthalpy, Hess\'s law, entropy, Gibbs energy & spontaneity',
    },
    {
      id: 'c_equil', subj: 'C', name: 'Equilibrium (Chemical + Ionic)', ncert: 'NCERT XI Ch 6',
      unit: 'Unit 6 · Equilibrium', hours: 20, diff: 3,
      w: w(3.7, 5.0, 7.1, 5.3, 33, 'High'), pv: [0.8, 1.3],
      pre: ['c_mole', 'c_thermo'],
      c12: [
        d('elec', true, 'The Nernst equation is built on the reaction quotient Q and equilibrium constant K.'),
        d('pract', true, 'Salt analysis relies on Ksp, common-ion effect, pH and indicators.'),
        d('sol', false, 'Henry\'s law is a gas–liquid equilibrium.'),
        d('amines', false, 'Kb / pKb comparisons of amine basicity.'),
        d('ald', false, 'Ka / pKa comparisons of carboxylic-acid strength.'),
      ],
      topics: 'Kp/Kc, Le Chatelier, pH, buffers, hydrolysis, solubility product',
    },
    {
      id: 'c_redox', subj: 'C', name: 'Redox Reactions', ncert: 'NCERT XI Ch 7',
      unit: 'Unit 7 · Redox Reactions and Electrochemistry', hours: 7, diff: 1,
      w: w(2.0, 0.0, 0.9, 1.0, 12, 'Low'), pv: null,
      pre: ['c_mole', 'c_period'],
      c12: [
        d('elec', true, 'Half-cell reactions and electrode potentials are redox reactions.'),
        d('dfb', true, 'Reactions of KMnO₄ and K₂Cr₂O₇ and variable oxidation states.'),
        d('pract', false, 'Redox titrations (oxalic acid / Mohr\'s salt vs KMnO₄).'),
      ],
      note: 'Low direct weightage, but redox is tested inside Electrochemistry and d-block questions.',
      topics: 'Oxidation number, balancing (ion-electron & oxidation-number methods), n-factor',
    },
    {
      id: 'c_goc', subj: 'C', name: 'Organic Chemistry: Basic Principles (GOC)', ncert: 'NCERT XI Ch 8',
      unit: 'Unit 14 · Some Basic Principles of Organic Chemistry', hours: 22, diff: 3,
      w: w(8.1, 6.5, 4.0, 6.2, 31, 'High'), pv: [1.6, 2.0],
      pre: ['c_bond'],
      c12: [
        d('halo', true, 'SN1/SN2 and elimination depend on carbocation stability and nucleophiles.'),
        d('alc', true, 'Acidity of alcohols/phenols and dehydration mechanism use inductive & resonance effects.'),
        d('ald', true, 'Nucleophilic addition and α-H acidity rely on electronic effects.'),
        d('amines', true, 'Basicity order of amines is explained by inductive, resonance and solvation effects.'),
        d('bio', false, 'Isomerism and stereochemistry of sugars and amino acids.'),
      ],
      topics: 'IUPAC, isomerism, inductive/resonance/hyperconjugation, reactive intermediates',
    },
    {
      id: 'c_purif', subj: 'C', name: 'Purification & Characterisation of Organic Compounds', ncert: 'NCERT XI Ch 8 (Sec. 8.8–8.10)',
      unit: 'Unit 13 · Purification and Characterisation', hours: 6, diff: 1,
      w: w(3.1, 5.5, 4.4, 4.4, 32, 'Medium'), pv: null,
      pre: ['c_mole'],
      c12: [d('pract', true, 'Detection of N, S and halogens (Lassaigne\'s test) and functional-group tests.')],
      topics: 'Crystallisation, distillation, chromatography, Lassaigne\'s test, Dumas/Kjeldahl/Carius',
    },
    {
      id: 'c_hc', subj: 'C', name: 'Hydrocarbons', ncert: 'NCERT XI Ch 9',
      unit: 'Unit 15 · Hydrocarbons', hours: 18, diff: 2,
      w: w(4.6, 6.5, 7.6, 6.2, 32, 'High'), pv: [1.1, 1.6],
      pre: ['c_goc'],
      c12: [
        d('halo', true, 'Haloalkanes are made from alkenes (Markovnikov / peroxide effect).'),
        d('alc', true, 'Hydration of alkenes; electrophilic substitution carries over to phenols.'),
        d('ald', false, 'Ozonolysis and Friedel–Crafts acylation give carbonyl compounds.'),
        d('amines', false, 'Directive influence of groups in aromatic substitution.'),
      ],
      topics: 'Alkanes, alkenes, alkynes, benzene: mechanisms, Markovnikov, EAS, directive effects',
    },
    {
      id: 'c_pblk', subj: 'C', name: 'p-Block Elements (Groups 13 & 14)', ncert: 'Coaching syllabus (dropped from rationalised NCERT)',
      unit: 'Unit 10 · p-Block Elements (Groups 13–18)', hours: 10, diff: 2,
      w: w(6.1, 3.5, 4.4, 4.7, 32, 'Medium'), pv: null, sharedUnit: true,
      pre: ['c_period', 'c_bond'],
      c12: [d('pb12', true, 'Groups 15–18 continue the same group-trend reasoning and structures.')],
      note: 'Still in the JEE Main 2027 syllabus (Unit 10), though not in the rationalised NCERT Class 11 book. Most coaching programmes teach groups 13–14 in Class 11. The 4.7 % is for the whole p-block unit (groups 13–18).',
      topics: 'Boron & carbon families: trends, anomalous behaviour, key compounds',
    },

    // ========================== MATHEMATICS ==========================
    {
      id: 'm_sets', subj: 'M', name: 'Sets, Relations & Functions', ncert: 'NCERT XI Ch 1–2',
      unit: 'Unit 1 · Sets, Relations and Functions', hours: 14, diff: 2,
      w: w(6.7, 7.5, 5.3, 6.5, 34, 'High'), pv: [1.3, 1.7], sharedUnit: true,
      pre: [],
      c12: [
        d('cd', true, 'Continuity/differentiability questions are about functions: domain, range, |x|, [x].'),
        d('itf', true, 'Inverse trig functions need one-one/onto functions and principal ranges.'),
        d('defint', false, 'Properties of definite integrals use even/odd/periodic functions.'),
        d('indef', false, 'Composite functions are the basis of substitution.'),
      ],
      note: 'The 6.5 % covers the whole unit (Class 11 sets/relations/functions + Class 12 types of relations & functions).',
      topics: 'Sets, relations, domain & range, composition, graphs of standard functions',
    },
    {
      id: 'm_trig', subj: 'M', name: 'Trigonometry', ncert: 'NCERT XI Ch 3',
      unit: 'Unit 14 · Trigonometry', hours: 18, diff: 2,
      w: w(2.2, 3.0, 4.0, 3.1, 24, 'Medium'), pv: null,
      pre: ['m_sets'],
      c12: [
        d('itf', true, 'Inverse trig is built directly on trig functions and identities.'),
        d('cd', true, 'Limits and derivatives of trig functions.'),
        d('indef', true, 'Integration using trig identities and substitutions.'),
        d('defint', true, 'Most definite-integral tricks involve trig functions.'),
        d('d3', false, 'Direction cosines and angles between lines.'),
        d('vec', false, 'Dot/cross products use cos θ and sin θ.'),
      ],
      topics: 'Identities, compound & multiple angles, trig equations, graphs',
    },
    {
      id: 'm_complex', subj: 'M', name: 'Complex Numbers', ncert: 'NCERT XI Ch 4',
      unit: 'Unit 2 · Complex Numbers and Quadratic Equations', hours: 14, diff: 2,
      w: w(3.9, 4.0, 3.6, 3.8, 32, 'Medium'), pv: null,
      pre: ['m_trig'], c12: [],
      topics: 'Algebra of complex numbers, modulus & argument, Argand plane, polar form, roots of unity',
    },
    {
      id: 'm_quad', subj: 'M', name: 'Quadratic Equations', ncert: 'NCERT XI Ch 4 (+ coaching)',
      unit: 'Unit 2 · Complex Numbers and Quadratic Equations', hours: 12, diff: 2,
      w: w(3.5, 3.5, 4.9, 4.0, 32, 'Medium'), pv: null,
      pre: [],
      c12: [
        d('cd', false, 'Sign analysis of quadratics for domains and continuity.'),
        d('aod', false, 'Monotonicity and maxima/minima reduce to quadratic inequalities.'),
        d('matdet', false, 'Determinant equations often reduce to quadratics.'),
      ],
      topics: 'Roots & coefficients, nature of roots, location of roots, quadratic inequalities',
    },
    {
      id: 'm_pnc', subj: 'M', name: 'Permutations & Combinations', ncert: 'NCERT XI Ch 6',
      unit: 'Unit 4 · Permutations and Combinations', hours: 14, diff: 3,
      w: w(3.5, 5.5, 4.0, 4.3, 33, 'Medium'), pv: [1.1, 1.2],
      pre: [],
      c12: [d('prob12', true, 'Counting favourable outcomes is P&C.')],
      topics: 'Counting principle, arrangements, selections, distributions, circular permutations',
    },
    {
      id: 'm_binom', subj: 'M', name: 'Binomial Theorem', ncert: 'NCERT XI Ch 7',
      unit: 'Unit 5 · Binomial Theorem', hours: 10, diff: 2,
      w: w(4.1, 5.0, 4.0, 4.4, 35, 'Medium'), pv: [1.2, 1.1],
      pre: ['m_pnc'],
      c12: [d('prob12', false, 'Binomial distribution uses binomial coefficients.')],
      topics: 'General & middle term, coefficient problems, sum of coefficients',
    },
    {
      id: 'm_seq', subj: 'M', name: 'Sequences & Series', ncert: 'NCERT XI Ch 8',
      unit: 'Unit 6 · Sequence and Series', hours: 14, diff: 2,
      w: w(5.7, 6.0, 6.7, 6.1, 35, 'High'), pv: [1.5, 1.6],
      pre: [],
      c12: [
        d('defint', false, 'Definite integral as the limit of a sum.'),
        d('prob12', false, 'Geometric series in repeated-trial probability.'),
      ],
      topics: 'AP, GP, AM–GM, special series, sum of n terms',
    },
    {
      id: 'm_sl', subj: 'M', name: 'Straight Lines', ncert: 'NCERT XI Ch 9',
      unit: 'Unit 10 · Co-ordinate Geometry', hours: 12, diff: 2,
      w: w(4.3, 4.0, 3.1, 3.8, 29, 'Medium'), pv: null,
      pre: ['m_trig'],
      c12: [
        d('area', true, 'Areas are bounded by lines and curves.'),
        d('aod', true, 'Tangents and normals are straight lines with a given slope.'),
        d('d3', false, 'Equations of a line in 3D generalise 2D forms.'),
        d('vec', false, 'Section formula and direction of a line.'),
      ],
      topics: 'Forms of a line, angle between lines, distance formulas, family of lines',
    },
    {
      id: 'm_circle', subj: 'M', name: 'Circles', ncert: 'NCERT XI Ch 10 (Circle)',
      unit: 'Unit 10 · Co-ordinate Geometry', hours: 12, diff: 2,
      w: w(4.1, 2.0, 4.0, 3.4, 29, 'Medium'), pv: null,
      pre: ['m_sl'],
      c12: [
        d('area', true, 'Areas bounded by circles and lines.'),
        d('aod', false, 'Tangents to circles via derivatives.'),
      ],
      topics: 'Standard & general forms, tangents, chords, family of circles',
    },
    {
      id: 'm_conic', subj: 'M', name: 'Conic Sections (Parabola, Ellipse, Hyperbola)', ncert: 'NCERT XI Ch 10',
      unit: 'Unit 10 · Co-ordinate Geometry', hours: 18, diff: 3,
      w: w(5.0, 10.5, 7.6, 7.7, 35, 'High'), pv: [2.2, 3.0],
      pre: ['m_sl', 'm_circle'],
      c12: [
        d('area', true, 'Areas bounded by parabolas and ellipses are standard JEE questions.'),
        d('de', false, 'Forming differential equations of families of conics.'),
        d('aod', false, 'Tangents/normals to conics.'),
      ],
      topics: 'Parabola, ellipse, hyperbola: standard forms, focus-directrix, tangents & normals',
    },
    {
      id: 'm_3d', subj: 'M', name: 'Introduction to 3D Geometry', ncert: 'NCERT XI Ch 11',
      unit: 'Unit 11 · Three Dimensional Geometry', hours: 4, diff: 1,
      w: w(7.0, 8.0, 7.6, 7.5, 35, 'High'), pv: [1.9, 1.8], sharedUnit: true, tierOverride: 'Medium',
      pre: ['m_sl'],
      c12: [
        d('d3', true, 'Coordinates, distance and section formula in 3D are the starting point.'),
        d('vec', true, 'Position vectors and components need 3D coordinates.'),
      ],
      note: 'The 7.5 % is for the whole 3D unit, which is mostly Class 12. The Class 11 part is a short foundation, so it is treated as Medium here.',
      topics: 'Coordinates in space, distance formula, section formula',
    },
    {
      id: 'm_lim', subj: 'M', name: 'Limits & Derivatives', ncert: 'NCERT XI Ch 12',
      unit: 'Unit 7 · Limit, Continuity and Differentiability', hours: 16, diff: 2,
      w: w(7.8, 5.5, 5.3, 6.2, 34, 'High'), pv: null, sharedUnit: true,
      pre: ['m_sets', 'm_trig'],
      c12: [
        d('cd', true, 'Continuity and differentiability are defined with limits.'),
        d('aod', true, 'Applications of derivatives need derivative rules.'),
        d('indef', true, 'Integration is anti-differentiation.'),
        d('defint', true, 'Definite integrals use limits and antiderivatives.'),
        d('de', true, 'Differential equations are written with derivatives.'),
        d('area', true, 'Area under curves uses definite integration.'),
      ],
      note: 'The 6.2 % covers the whole unit (Class 11 limits + Class 12 continuity & differentiability). This chapter unlocks all of Class 12 calculus.',
      topics: 'Standard limits, L\'Hôpital-style forms, first-principles derivatives, rules',
    },
    {
      id: 'm_stats', subj: 'M', name: 'Statistics', ncert: 'NCERT XI Ch 13',
      unit: 'Unit 13 · Statistics and Probability', hours: 6, diff: 1,
      w: w(2.2, 2.0, 4.0, 2.7, 25, 'Low'), pv: null,
      pre: [],
      c12: [d('prob12', false, 'Mean and variance of a random variable.')],
      topics: 'Mean deviation, variance, standard deviation for grouped/ungrouped data',
    },
    {
      id: 'm_prob', subj: 'M', name: 'Probability (Class 11 basics)', ncert: 'NCERT XI Ch 14',
      unit: 'Unit 13 · Statistics and Probability', hours: 10, diff: 2,
      w: w(4.4, 3.5, 4.0, 4.0, 33, 'Medium'), pv: [1.0, 1.1], sharedUnit: true,
      pre: ['m_pnc', 'm_sets'],
      c12: [d('prob12', true, 'Conditional probability and Bayes\' theorem start from sample spaces and events.')],
      note: 'The 4.0 % covers the whole probability chapter (Class 11 basics + Class 12 conditional probability and distributions).',
      topics: 'Sample space, events, axiomatic probability, addition rule',
    },
  ];

  // ---------------- Sources ---------------------------------------------
  const SOURCES = [
    {
      id: 'nta', label: 'NTA — Syllabus for JEE (Main) 2027, Paper 1',
      url: 'https://jeemain.nta.nic.in/',
      use: 'Official list of units and topics. Every chapter in this app maps to a unit in this syllabus (the PDF you provided).',
    },
    {
      id: 'md', label: 'Margdarshan — JEE Main Chapter-wise Weightage Table: All 72 Chapters (10 Dec 2026)',
      url: 'https://marg-darshan.com/blog/jee-main-chapter-wise-weightage-table-all-72-chapters/166',
      use: 'Primary weightage data: 35 official NTA shifts (2024 Jan+Apr, Apr 2025, Apr 2026), 2,895 questions, post-2024 syllabus only. Gives per-year %, 3-year average, shifts asked and tiers.',
    },
    {
      id: 'pv', label: 'PYQ Vault — JEE Main chapter-wise weightage 2026 (29 Nov 2026)',
      url: 'https://www.pyqvault.com/blog/jee-main-chapter-wise-weightage-2026',
      use: 'Cross-check over 2021–2026 (about 10,500 questions): average questions per 25-question paper, 2021–24 vs 2025–26. Only top-10 chapters per subject are published.',
    },
    {
      id: 'cd', label: 'Collegedunia — JEE Main chapter-wise weightage (year-wise tables)',
      url: 'https://collegedunia.com/exams/jee-main/chapter-wise-weightage',
      use: 'Secondary cross-check of which chapters stay high-yield year after year.',
    },
    {
      id: 'ncert', label: 'NCERT — Rationalised textbooks, Physics/Chemistry/Mathematics, Classes XI & XII',
      url: 'https://ncert.nic.in/textbook.php',
      use: 'Chapter boundaries and the Class 11 → Class 12 dependency links. Each link states the exact concept a Class 12 chapter reuses.',
    },
    {
      id: 'cepeda', label: 'Cepeda, Pashler, Vul, Wixted & Rohrer (2006). Distributed practice in verbal recall tasks. Psychological Bulletin, 132(3), 354–380.',
      url: 'https://doi.org/10.1037/0033-2909.132.3.354',
      use: 'Evidence for spaced (distributed) review. Basis for the 1-3-7-14-30 day revision ladder.',
    },
    {
      id: 'dunlosky', label: 'Dunlosky et al. (2013). Improving Students\' Learning With Effective Learning Techniques. Psychological Science in the Public Interest, 14(1), 4–58.',
      url: 'https://doi.org/10.1177/1529100612453266',
      use: 'Rates practice testing and distributed practice as "high utility". Basis for the weekly tests and mistake analysis.',
    },
  ];

  // ---------------- Subtopics (what to cover, in teaching order) -------------
  // [name, relative size]. Taken from the JEE Main 2027 syllabus units and the
  // NCERT section order. Sizes only split a chapter's work between subtopics.
  const TOPICS = {
    p_units: [['Units & the SI system', 1], ['Least count & significant figures', 1], ['Errors in measurement', 1.5], ['Dimensional analysis & its applications', 1.5]],
    p_kin: [['Motion in a straight line & motion graphs', 1.5], ['Equations of uniformly accelerated motion', 1], ['Vectors: addition & components', 1], ['Relative velocity in 1D & 2D', 1.5], ['Projectile motion', 2], ['Uniform circular motion', 1]],
    p_nlm: [["Newton's laws of motion & momentum", 1], ['Free body diagrams & equilibrium of forces', 1.5], ['Constraint relations, pulleys & connected bodies', 1.5], ['Friction: static, kinetic & rolling', 2], ['Pseudo force & non-inertial frames', 1], ['Circular dynamics: level & banked roads', 1.5], ['Impulse & conservation of momentum', 1]],
    p_wep: [['Work by constant & variable forces', 1], ['Work–energy theorem', 1], ['Potential energy, conservative forces & springs', 1.5], ['Power', 0.5], ['Conservation of mechanical energy', 1], ['Motion in a vertical circle', 1.5], ['Collisions in 1D & 2D', 2]],
    p_rot: [['Centre of mass', 1.5], ['Moment of inertia, parallel & perpendicular axes', 2], ['Torque & rotational equilibrium', 1.5], ['Angular momentum & its conservation', 1.5], ['Rotational dynamics (τ = Iα)', 1.5], ['Rolling motion', 2], ['Rotational kinetic energy & work', 1]],
    p_grav: [["Newton's law of gravitation", 0.5], ['Acceleration due to gravity & its variation', 1], ['Gravitational field & potential', 1.5], ['Gravitational potential energy', 1], ['Escape & orbital velocity', 1], ['Satellites: energy & time period', 1], ["Kepler's laws", 1]],
    p_solids: [["Stress, strain & Hooke's law", 1], ["Young's, bulk & rigidity modulus", 1], ['Elastic potential energy & applications', 1]],
    p_fluids: [["Pressure & Pascal's law", 1], ['Buoyancy & pressure in a fluid column', 1], ["Bernoulli's principle & applications", 1.5], ["Viscosity, Stokes' law & terminal velocity", 1], ['Surface tension & surface energy', 1], ['Excess pressure, drops, bubbles & capillary rise', 1.5]],
    p_thermal: [['Temperature & thermal expansion', 1], ['Specific heat & calorimetry', 1], ['Change of state & latent heat', 1], ['Conduction', 1], ["Convection, radiation & Newton's law of cooling", 1]],
    p_thermo: [['Zeroth & first law, internal energy', 1], ['Isothermal, adiabatic, isobaric & isochoric processes', 2], ['Work done & PV diagrams', 1.5], ['Heat engines & refrigerators', 1], ['Second law: reversible & irreversible processes', 1]],
    p_ktg: [['Ideal gas equation & kinetic theory assumptions', 1], ['Pressure & kinetic interpretation of temperature', 1], ['RMS, mean & most probable speed', 1], ['Degrees of freedom & equipartition of energy', 1], ['Specific heats of gases & mean free path', 1]],
    p_osc: [['Periodic motion & the SHM equation', 1.5], ['Phase, velocity & acceleration in SHM', 1], ['Energy in SHM', 1], ['Spring–mass systems & spring combinations', 1.5], ['Simple pendulum', 1]],
    p_waves: [['Transverse & longitudinal waves, wave equation', 1.5], ['Speed of waves in strings & gases', 1], ['Superposition & reflection of waves', 1], ['Standing waves in strings', 1.5], ['Organ pipes: open & closed', 1.5], ['Beats', 1]],

    c_mole: [["Laws of chemical combination & Dalton's theory", 0.5], ['Atomic & molecular mass, mole concept', 1.5], ['Percentage composition, empirical & molecular formula', 1], ['Stoichiometry & limiting reagent', 1.5], ['Concentration terms: molarity, molality, mole fraction', 1.5]],
    c_atom: [['Electromagnetic radiation & photoelectric effect', 1], ['Hydrogen spectrum & Bohr model', 2], ['Dual nature, de Broglie & Heisenberg', 1], ['Quantum numbers & atomic orbitals', 1.5], ['Shapes of s, p, d orbitals & nodes', 1], ["Aufbau, Pauli, Hund & electronic configuration", 1.5]],
    c_period: [['Modern periodic law & periodic table', 0.5], ['Atomic & ionic radii', 1], ['Ionisation enthalpy', 1], ['Electron gain enthalpy & electronegativity', 1], ['Valence, oxidation states & chemical reactivity', 1]],
    c_bond: [['Ionic bonding & lattice enthalpy', 1], ['Covalent bonding, Lewis structures & formal charge', 1], ["Fajan's rule & dipole moment", 1], ['VSEPR theory & molecular shapes', 2], ['Valence bond theory & hybridisation', 2], ['Molecular orbital theory & bond order', 2], ['Resonance, metallic & hydrogen bonding', 1]],
    c_thermo: [['System, surroundings & state functions', 0.5], ['First law: work, heat, internal energy & enthalpy', 1.5], ['Heat capacity & calorimetry', 1], ["Hess's law & enthalpies of reaction", 1.5], ['Bond enthalpy', 1], ['Entropy & the second law', 1], ['Gibbs energy, spontaneity & ΔG° vs K', 1.5]],
    c_equil: [['Dynamic equilibrium & physical equilibria', 0.5], ['Law of mass action, Kp & Kc', 1.5], ["Le Chatelier's principle", 1], ['Acids & bases: Arrhenius, Brønsted, Lewis', 1], ['Ionisation constants & pH', 1.5], ['Common-ion effect & salt hydrolysis', 1.5], ['Buffer solutions', 1], ['Solubility product', 1.5]],
    c_redox: [['Oxidation number rules', 1], ['Types of redox reactions', 0.5], ['Balancing: ion-electron method', 1.5], ['Balancing: oxidation-number method', 1], ['Equivalent weight & n-factor', 1]],
    c_goc: [['IUPAC nomenclature', 1.5], ['Isomerism: structural & stereo', 2], ['Hybridisation & shapes of organic molecules', 0.5], ['Inductive & electromeric effects', 1], ['Resonance & hyperconjugation', 1.5], ['Carbocations, carbanions & free radicals', 1.5], ['Electrophiles, nucleophiles & reaction types', 1], ['Acidity & basicity of organic compounds', 1]],
    c_purif: [['Crystallisation, sublimation & distillation', 1], ['Chromatography & differential extraction', 1], ["Qualitative analysis: Lassaigne's test", 1], ['Quantitative analysis: C, H, N, halogens, S, P', 1.5]],
    c_hc: [['Alkanes: conformations & halogenation', 1.5], ['Alkenes: isomerism & preparation', 1], ['Alkenes: electrophilic addition, Markovnikov & peroxide effect', 2], ['Ozonolysis & polymerisation', 1], ['Alkynes: acidity & addition reactions', 1.5], ['Benzene: structure & aromaticity', 1], ['Electrophilic aromatic substitution & Friedel–Crafts', 1.5], ['Directive influence of substituents', 1]],
    c_pblk: [['Group 13: trends & anomalous behaviour of boron', 1.5], ['Boron compounds: borax, boric acid, diborane', 1], ['Group 14: trends & anomalous behaviour of carbon', 1.5], ['Allotropes of carbon & silicon compounds', 1]],

    m_sets: [['Sets, subsets & set operations', 1], ['Venn diagrams & power set', 0.5], ['Relations & types of relations', 1], ['Functions: domain & range', 2], ['One-one & onto functions', 1], ['Composition of functions', 1], ['Graphs of standard functions', 1]],
    m_trig: [['Trig ratios & allied angles', 1], ['Compound angle formulae', 1.5], ['Multiple & sub-multiple angles', 1.5], ['Sum–product transformations', 1], ['Trigonometric equations', 1.5], ['Graphs & range of trig functions', 1]],
    m_complex: [['Algebra of complex numbers', 1], ['Modulus & conjugate', 1], ['Argand plane & argument', 1], ['Polar & Euler form', 1.5], ['Cube roots of unity', 1], ['Geometry of complex numbers (locus)', 1.5]],
    m_quad: [['Roots & the discriminant', 1], ['Nature of roots', 1], ['Relationship between roots & coefficients', 1.5], ['Forming equations with given roots', 0.5], ['Common roots & location of roots', 1.5], ['Quadratic inequalities & range of expressions', 1]],
    m_pnc: [['Fundamental principle of counting', 1], ['Permutations', 1.5], ['Combinations', 1.5], ['Arrangements with repetition & restrictions', 1.5], ['Circular permutations', 1], ['Distribution & grouping', 1.5]],
    m_binom: [['Binomial theorem for a positive index', 1], ['General term & middle term', 1.5], ['Coefficient of a term & term independent of x', 1.5], ['Properties & sums of binomial coefficients', 1.5]],
    m_seq: [['Arithmetic progression', 1], ['Geometric progression', 1], ['Arithmetic & geometric means, AM–GM', 1.5], ['Sums of special series (Σn, Σn², Σn³)', 1.5], ['Method of differences & AGP', 1.5]],
    m_sl: [['Distance & section formula, locus', 1], ['Slope & angle between lines', 1], ['Forms of the equation of a line', 1.5], ['Distance of a point from a line', 1], ['Family of lines & concurrency', 1], ['Centroid, orthocentre & circumcentre', 1]],
    m_circle: [['Standard & general equation of a circle', 1], ['Circle on a given diameter', 0.5], ['Line–circle intersection & tangents', 1.5], ['Chords, normals & position of a point', 1], ['Family of circles & two-circle problems', 1.5]],
    m_conic: [['Sections of a cone', 0.5], ['Parabola: standard forms & focal properties', 2], ['Tangents & normals to a parabola', 1], ['Ellipse: standard forms & eccentricity', 1.5], ['Tangents & normals to an ellipse', 1], ['Hyperbola: standard forms & asymptotes', 1.5], ['Tangents & normals to a hyperbola', 1]],
    m_3d: [['Coordinates of a point in space', 1], ['Distance formula in 3D', 1], ['Section formula in 3D', 1]],
    m_lim: [['Limits & algebra of limits', 1], ['Standard limits: trig, exponential, log', 1.5], ['Indeterminate forms & evaluation techniques', 1.5], ['Derivative from first principles', 1], ['Sum, product & quotient rules', 1], ['Derivatives of standard functions', 1]],
    m_stats: [['Mean, median & mode', 1], ['Mean deviation', 1], ['Variance & standard deviation', 1.5], ['Grouped data & combined variance', 1]],
    m_prob: [['Random experiments & sample space', 1], ['Events & algebra of events', 1], ['Axiomatic probability', 1], ['Addition rule & complementary events', 1.5]],
  };
  CHAPTERS.forEach((c) => { c.topicList = TOPICS[c.id]; if (!c.topicList) throw new Error('No topics for ' + c.id); });

  return { SUBJECTS, CLASS12, CHAPTERS, SOURCES };
})();
