import { usePageTitle } from '../context/PageTitle';
import { Button, Empty } from '../components/ui';

const NotFound = () => {
    usePageTitle('Page not found');
    return <Empty icon="search" title="This page isn't here" action={<Button to="/">Go to the home page</Button>}>The link may be old or mistyped.</Empty>;
};

export default NotFound;
