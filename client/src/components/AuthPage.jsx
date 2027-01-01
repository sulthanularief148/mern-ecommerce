import Fabric from './Fabric';
import { LogoMark } from './Logo';

const AuthPage = ({ title, note, children }) => (
    <div className="mx-auto max-w-md md:mt-12">
        <Fabric weave="indigo" scale={0.9} teeth={18} depth={7} top={false} className="grid h-32 place-items-center md:h-36"><span className="grid h-20 w-20 place-items-center bg-white"><LogoMark className="h-14 w-14" /></span></Fabric>
        <div className="px-5 pt-7 md:px-0">
            <h2 className="display text-3xl">{title}</h2>
            {note && <p className="mt-2 text-muted">{note}</p>}
            <div className="mt-6">{children}</div>
        </div>
    </div>
);

export default AuthPage;
