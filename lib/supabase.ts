
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://xadptzyhhrgoqxrgmyxd.supabase.co';
const supabaseKey = 'sb_publishable_M7dHYhgDHjqrTFNmyCsx3A_0vNFZd3C';

export const supabase = createClient(supabaseUrl, supabaseKey);
