import React from 'react';
import {Composition} from 'remotion';
import {HingeVideo} from './HingeVideo';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="HingeShort"
      component={HingeVideo}
      durationInFrames={720} // 24 detik @ 30fps
      fps={30}
      width={1080}
      height={1920} // format vertikal 9:16 untuk Shorts
    />
  );
};
