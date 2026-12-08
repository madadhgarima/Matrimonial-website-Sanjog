import defaultAvatar from '../../images/default-avatar.svg';
import profile1 from '../../images/profile1.jpg';
import profile1Gallery1 from '../../images/profile1_gallery1.jpg';
import profile1Gallery2 from '../../images/profile1_gallery2.jpg';
import profile1Gallery3 from '../../images/profile1_gallery3.jpg';
import profile1Gallery4 from '../../images/profile1_gallery4.jpg';
import profile2 from '../../images/profile2.jpg';
import profile3 from '../../images/profile3.jpg';
import profile4 from '../../images/profile4.jpg';
import profile5 from '../../images/profile5.jpg';
import profile6 from '../../images/profile6.jpg';
import logoImg from '../../loginimages/logo.jpeg';
import lightsImg from '../../loginimages/lights.jpg';
import loginPicImg from '../../loginimages/loginpic.jpg';
import wedding2Img from '../../loginimages/wedding2.jpg';

export const ASSETS = {
  defaultAvatar,
  profile1,
  profile1Gallery1,
  profile1Gallery2,
  profile1Gallery3,
  profile1Gallery4,
  profile2,
  profile3,
  profile4,
  profile5,
  profile6,
  logoImg,
  lightsImg,
  loginPicImg,
  wedding2Img
};

const ASSET_PATH_MAP = {
  'images/default-avatar.svg': defaultAvatar,
  'images/profile1.jpg': profile1,
  'images/profile1_gallery1.jpg': profile1Gallery1,
  'images/profile1_gallery2.jpg': profile1Gallery2,
  'images/profile1_gallery3.jpg': profile1Gallery3,
  'images/profile1_gallery4.jpg': profile1Gallery4,
  'images/profile2.jpg': profile2,
  'images/profile3.jpg': profile3,
  'images/profile4.jpg': profile4,
  'images/profile5.jpg': profile5,
  'images/profile6.jpg': profile6,
  'loginimages/logo.jpeg': logoImg,
  'loginimages/lights.jpg': lightsImg,
  'loginimages/loginpic.jpg': loginPicImg,
  'loginimages/wedding2.jpg': wedding2Img
};

/**
 * Resolves stored relative image paths (e.g. "images/profile1.jpg") to Vite-bundled URLs
 * while passing through data: URLs and external https:// URLs unchanged.
 */
export function resolveAssetPath(path) {
  if (!path || typeof path !== 'string') return defaultAvatar;
  const trimmed = path.trim();
  if (!trimmed) return defaultAvatar;
  if (trimmed.startsWith('data:') || trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/assets/')) {
    return trimmed;
  }
  const normalized = trimmed.replace(/^\/+/, '');
  return ASSET_PATH_MAP[normalized] || trimmed;
}

export default ASSETS;
