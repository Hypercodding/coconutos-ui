'use client';
import { Avatar, AvatarStack, UnassignedAvatar } from '@coconutos/ui';

export default function AvatarDemo() {
  return (
    <div className="demo-row">
      <Avatar name="Ayesha Khan" size={40} online />
      <Avatar name="Sara Javed" size={32} />
      <Avatar name="Crescent Clinics" kind="company" size={40} />
      <AvatarStack names={['Sara Javed', 'Hamza Ali', 'Hina Raza', 'Ali Raza', 'Ayesha Khan']} />
      <UnassignedAvatar />
    </div>
  );
}
