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
          <h2>Ganga</h2>
          <p>
            O'zbekistondagi eng yirik restoran platformasi. Minglab restoranlar
            va ularning menyularini bitta joyda toping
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
              <span>+998 88 809 67 67</span>
            </li>

            <li>
              <MdOutlineLocationOn />
              Toshkent shahri, Amir Temur ko'chasi, 1-uy
            </li>
            <div className="links">
              <PiTelegramLogoLight />
              <FaInstagram />
              <FiFacebook />
            </div>
          </ul>
        </div>
      </div>
    </div>
  );
}
