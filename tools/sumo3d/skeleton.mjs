// Fighter skeleton facts shared by the sumo3d tools (Nitin's 22-bone Mixamo rig).
export const JOINTS = ['Hips','LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase','RightUpLeg','RightLeg','RightFoot','RightToeBase','Spine','Spine1','Spine2','LeftShoulder','LeftArm','LeftForeArm','LeftHand','Neck','Head','RightShoulder','RightArm','RightForeArm','RightHand'];
// end markers (no bone of their own; they give the last bone of each chain its length/direction)
export const ENDS = ['HeadTop','LeftHandEnd','RightHandEnd','LeftToeEnd','RightToeEnd'];
// the child each joint points at
export const AIM = {
  Hips: 'Spine', Spine: 'Spine1', Spine1: 'Spine2', Spine2: 'Neck', Neck: 'Head', Head: 'HeadTop',
  LeftUpLeg: 'LeftLeg', LeftLeg: 'LeftFoot', LeftFoot: 'LeftToeBase', LeftToeBase: 'LeftToeEnd',
  RightUpLeg: 'RightLeg', RightLeg: 'RightFoot', RightFoot: 'RightToeBase', RightToeBase: 'RightToeEnd',
  LeftShoulder: 'LeftArm', LeftArm: 'LeftForeArm', LeftForeArm: 'LeftHand', LeftHand: 'LeftHandEnd',
  RightShoulder: 'RightArm', RightArm: 'RightForeArm', RightForeArm: 'RightHand', RightHand: 'RightHandEnd',
};
export const mirrorName = n => n.startsWith('Left') ? 'Right' + n.slice(4) : n.startsWith('Right') ? 'Left' + n.slice(5) : n;
// fill Right* from Left* (x mirrored) unless given; fit files only need the left side
export function completeFit(fit) {
  const j = { ...fit.joints };
  for (const [k, v] of Object.entries(fit.joints)) if (k.startsWith('Left') && !fit.joints[mirrorName(k)]) j[mirrorName(k)] = [-v[0], v[1], v[2]];
  for (const n of [...JOINTS, ...ENDS]) if (!j[n]) throw new Error(`fit is missing joint ${n}`);
  return j;
}
