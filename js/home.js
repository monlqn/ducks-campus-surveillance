// Home page: list the group's members from js/team.js.
import { group, members } from './team.js';

const list = document.getElementById('members');
if (list) {
  list.replaceChildren(
    ...members.map((m) => {
      const li = document.createElement('li');
      li.textContent = m.name;
      return li;
    }),
  );
}

const groupName = document.getElementById('group-name');
if (groupName) groupName.textContent = `Group ${group.name}`;
