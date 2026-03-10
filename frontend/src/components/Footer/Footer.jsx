import { FaInstagram } from "react-icons/fa6";
import { FiPhone } from "react-icons/fi";
import { PiTelegramLogoLight } from "react-icons/pi";
import { FiFacebook } from "react-icons/fi";
import { MdOutlineLocationOn } from "react-icons/md";

import "./Footer.scss";

export default function Footer() {
  return (
    <div className="bg">
      <div className="footer">
        <div className="item">
          <h2>EasyMenu</h2>
          <p>
            O'zbekistondagi eng samarali restoran boshqaruv platformasi.
            Restoraningizni zamonaviy usulda boshqaring.
          </p>
        </div>
        <div className="item">
          <h2>Yordam</h2>
          <ul>
            <li>Yo'riqnoma</li>
            <li>Maxfiylik siyosati</li>
            <li>Bog'lanish</li>
          </ul>
        </div>

        <div className="item">
          <h2>Aloqa</h2>
          <ul>
            <li>
              <FiPhone />
              <span>+998 99 198 07 47</span>
            </li>
            <li>
              <FiPhone />
              <span>+998 50 500 50 84</span>
            </li>

            <li>
              <MdOutlineLocationOn />
              Qarshi shahar, Tabassum ko'chasi
            </li>
            <div className="links">
              <a href="https://t.me/diyor_sanjarovich" target="_blank" rel="noreferrer">
                <PiTelegramLogoLight />
              </a>
              <a
                href="https://instagram.com/easymenu.uz"
                target="_blank"
                rel="noreferrer"
              >
                <FaInstagram />
              </a>
              <a href="#" target="_blank" rel="noreferrer">
                <FiFacebook />
              </a>
            </div>
          </ul>
        </div>
      </div>
    </div>
  );
}
