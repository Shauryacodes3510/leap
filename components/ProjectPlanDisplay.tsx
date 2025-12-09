import React from 'react';
import { ProjectPlan } from '../types';
import StudentBlueprint from './StudentBlueprint';

// This component is likely a remnant of a previous file structure.
// StudentBlueprint.tsx now handles the display of the project plan.
// This is provided to resolve build errors.
const ProjectPlanDisplay: React.FC<{ plan: ProjectPlan }> = ({ plan }) => {
  return <StudentBlueprint plan={plan} />;
};

export default ProjectPlanDisplay;
