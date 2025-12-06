import dayjs from "dayjs"

import { navIcons, navLinks } from "#constants"
// To get current Date & time; use dayjs; cmd: npm i dayjs

const Navbar = () => {
  return (
    <nav>
        <div>
            <img src="/images/logo.svg" alt="navbar" />
            <p className="font-bold">Saurojit's SysFolio</p>

            {/* We will have array of elements & will map over them */}
            <ul>
                {navLinks.map(({id, name}) => (
                    // if we add a {} then we need to add return 
                    // but () will automatically map through the array items
                    <li key={id}>
                        <p>{name}</p>
                    </li>
                ))}
            </ul>
        </div>

        <div>
            <ul>
                {navIcons.map(({ id, img }) => (
                    <li key={id}>
                        <img src={img}
                        className="icon-hover" 
                        alt={`icon-${id}`} />
                    </li>
                ))}
            </ul>

            <time>{dayjs().format('ddd MMM D  h:mm A')}</time>
        </div>
    </nav>
  )
}

export default Navbar