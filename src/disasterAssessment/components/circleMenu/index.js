import Vue from 'vue';
import store from '@/store';
import router from '@/router/router';
import Compo from './index.vue'
const extend = Vue.extend(Compo);
const instances = []
export default {
  create: (props, listeners = {}) => {
    const extend1 = new extend({
      store,
      router,
      propsData: {
        menu: props.menu || [],
        style: props.style || {},
        limit: props.limit || 6,
        showText: props.showText,
        show: props.show,
        props: props.props
      }
    });
    extend1.$mount()
    instances.push(extend1)
    return extend1.$el
  },
  destroy() {
    for (let i = instances.length - 1; i >= 0; i--) {
      if (instances[i]) {
        instances[i].beforeDestroy && instances[i].beforeDestroy()
        instances[i].destroyed && instances[i].destroyed()
        instances[i].$el && instances[i].$el.remove()
      }
    }
  }
}
