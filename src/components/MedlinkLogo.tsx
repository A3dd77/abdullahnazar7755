import React from 'react';
import { NewmaxLogo } from './NewmaxLogo';

interface MedlinkLogoProps {
  className?: string;
  showSubtitle?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'color' | 'white';
}

export const MedlinkLogo: React.FC<MedlinkLogoProps> = (props) => {
  return <NewmaxLogo {...props} />;
};

export { NewmaxLogo };
